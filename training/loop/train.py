import time

import torch

from loop import checkpoint, status, weights
from loop.networks import batch
from loop.report import Report
from loop.start import start


def save(run, iteration, ppo, copies, report, settings):
    """A checkpoint (D353): the weights with their check from inputs spread over the last stretch, the report, then
    the networks and the levels."""
    began = time.monotonic()
    inputs = ppo.storage.observations["policy"].flatten(0, 1)
    picked = inputs[torch.linspace(0, len(inputs) - 1, settings["run"]["check"]).long()]
    weights.write(run.root, ppo.actor, picked, settings["loop"]["activation"])
    report.write()
    run.save(iteration, checkpoint.state(iteration, ppo, copies))
    copies.clock.mark("saving")
    status.say(f"Iteration {iteration} saved in {time.monotonic() - began:.2f} s")


def stretch(ppo, copies, report, observations, settings, first):
    """Every copy plays a stretch of ticks on the policy's draws, then the stretch's returns are worked out; the
    execution's `first` stretch says when its first tick is done, the kernels' compiling included (D379)."""
    device = settings["run"]["device"]
    with torch.inference_mode():
        for tick in range(settings["loop"]["stretch"]):
            numbers = ppo.act(observations)
            copies.clock.mark("network")
            out = copies.step(numbers.cpu())
            observations = batch(out["observations"], device)
            score = torch.stack(list(out["score"].values())).sum(0)
            ppo.process_env_step(observations, score.to(device), (out["verdict"] != 0).to(device), {})
            report.tick(out)
            if first and not tick:
                status.phase("First tick done")
        ppo.compute_returns(observations)
    return observations


def train(given):
    """A training run (D353, D354, D357): every copy plays a stretch of ticks on the policy's draws, then PPO updates
    both networks from their scores; a checkpoint every `checkpoint` minutes and at the end of the execution's hours."""
    settings = given["settings"]
    size = settings["run"]
    run, copies, ppo, iteration = start(given)
    report, observations = Report(run.root / "report.json"), batch(copies.observations(), size["device"])
    resumed, started = iteration, time.monotonic()
    saved = started
    copies.clock.read()
    while time.monotonic() - started < size["hours"] * 3600:
        observations = stretch(ppo, copies, report, observations, settings, iteration == resumed)
        losses, figures = ppo.update()
        copies.clock.mark("network")
        iteration += 1
        report.close(iteration, copies.levels, copies.clock.read(), losses, figures)
        status.iteration(report.iterations[-1])
        if time.monotonic() - saved >= size["checkpoint"] * 60:
            save(run, iteration, ppo, copies, report, settings)
            saved = time.monotonic()
    save(run, iteration, ppo, copies, report, settings)
