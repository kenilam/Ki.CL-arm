import signal
import threading
import time

import torch

from loop import checkpoint, status, weights
from loop.learn import learn
from loop.networks import batch
from loop.report import Report
from loop.start import start


def save(run, iteration, ppo, copies, report, settings):
    """A checkpoint (D353): the weights with their check from inputs spread over the last stretch, the report, then
    the networks and the ladder."""
    began = time.monotonic()
    inputs = ppo.storage.observations["policy"].flatten(0, 1)
    picked = inputs[torch.linspace(0, len(inputs) - 1, settings["run"]["check"]).long()]
    weights.write(run.root, ppo.actor, picked, settings["loop"]["activation"])
    report.write()
    run.save(iteration, checkpoint.state(iteration, ppo, copies))
    copies.clock.mark("saving")
    status.say(f"Iteration {iteration} saved in {time.monotonic() - began:.2f} s")


def stretch(ppo, copies, report, observations, settings, first, stop):
    """Every copy plays a stretch of ticks, the practising ones on the policy's draws and the testers on its output
    without noise (D486), then the practising ones' returns are worked out; the execution's `first` stretch says when
    its first tick is done, the kernels' compiling included (D379). Once `stop` is set, the stretch ends after the tick
    under way with nothing, its ticks dropped (D378)."""
    device, own = settings["run"]["device"], copies.practising
    with torch.inference_mode():
        for tick in range(settings["loop"]["stretch"]):
            numbers = torch.cat([ppo.act(observations[:own]), ppo.actor(observations[own:])])
            copies.clock.mark("network")
            out = copies.step(numbers.cpu())
            observations = batch(out["observations"], device)
            score = torch.stack(list(out["score"].values())).sum(0)
            ppo.process_env_step(observations[:own], score[:own].to(device), (out["verdict"] != 0)[:own].to(device), {})
            report.tick(out)
            if first and not tick:
                status.phase("First tick done")
            if stop.is_set():
                return None
        ppo.compute_returns(observations[:own])
    return observations


def train(given):
    """A training run (D353, D354, D357): every copy plays a stretch, then the networks learn from the practising
    ones' scores (D441, D486); a checkpoint every `checkpoint` minutes and at the end of the execution's hours.
    A SIGTERM, as Cloud Run sends 10 s before it stops a task, saves the same way after the tick under way, then exits
    with 143, so the execution shows as failed (D378)."""
    stop = threading.Event()
    signal.signal(signal.SIGTERM, lambda *_: stop.set())
    settings = given["settings"]
    size = settings["run"]
    run, copies, ppo, iteration = start(given)
    report, observations = Report(run.root / "report.json"), batch(copies.observations(), size["device"])
    resumed, started = iteration, time.monotonic()
    saved = started
    copies.clock.read()
    while time.monotonic() - started < size["hours"] * 3600:
        observations = stretch(ppo, copies, report, observations, settings, iteration == resumed, stop)
        if observations is None:
            break
        iteration += 1
        losses, figures = learn(ppo, iteration, settings["loop"])
        copies.clock.mark("network")
        report.close(iteration, copies.ladder, copies.clock.read(), losses, figures)
        status.iteration(report.iterations[-1])
        if time.monotonic() - saved >= size["checkpoint"] * 60:
            save(run, iteration, ppo, copies, report, settings)
            saved = time.monotonic()
    if stop.is_set():
        status.say(f"SIGTERM, stopping at iteration {iteration}")
    save(run, iteration, ppo, copies, report, settings)
    if stop.is_set():
        raise SystemExit(143)
