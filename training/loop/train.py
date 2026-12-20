import time

import torch
from tensordict import TensorDict

from environment.copies import Copies
from loop import checkpoint, weights
from loop.folder import Run, folder, variable
from loop.networks import networks
from loop.report import Report
from policy.set import Set


def batch(observations, device):
    return TensorDict(observations, batch_size=[len(observations["policy"])]).to(device)


def save(run, iteration, ppo, copies, report, settings):
    """A checkpoint (D353): the weights with their check from inputs spread over the last stretch, the report, then
    the networks and the levels."""
    inputs = ppo.storage.observations["policy"].flatten(0, 1)
    picked = inputs[torch.linspace(0, len(inputs) - 1, settings["run"]["check"]).long()]
    weights.write(run.root, ppo.actor, picked, settings["loop"]["activation"])
    report.write()
    run.save(iteration, checkpoint.state(iteration, ppo, copies))
    copies.clock.mark("saving")


def train(given):
    """A training run (D353, D354, D357): every copy plays a stretch of ticks on the policy's draws, then PPO updates
    both networks from their scores; a checkpoint every `checkpoint` minutes and at the end of the execution's hours."""
    settings = given["settings"]
    size, loop, device = settings["run"], settings["loop"], settings["run"]["device"]
    cells = Set.read(folder("ARM_CELLS_FOLDER", given["set"]))
    kept = {**settings, "run": {key: value for key, value in size.items() if key != "hours"}}
    record = {"set": given["set"], "build": cells.build, "commit": variable("ARM_TRAINING_COMMIT"),
              "profile": given["profile"], "overrides": given["overrides"], "settings": kept}
    run = Run(folder("ARM_RUNS_FOLDER", given["run"]), record, size["kept"])
    torch.manual_seed(size["seed"])
    copies = Copies(cells, size["copies"], device, settings, size["seed"])
    ppo = networks(batch(copies.observations(), device), size["copies"], loop, device)
    iteration = checkpoint.resume(run.newest(), ppo, copies)
    report, observations = Report(run.root / "report.json"), batch(copies.observations(), device)
    started = saved = time.monotonic()
    copies.clock.read()
    while time.monotonic() - started < size["hours"] * 3600:
        with torch.inference_mode():
            for _ in range(loop["stretch"]):
                numbers = ppo.act(observations)
                copies.clock.mark("network")
                out = copies.step(numbers.cpu())
                observations = batch(out["observations"], device)
                score = torch.stack(list(out["score"].values())).sum(0)
                ppo.process_env_step(observations, score.to(device), (out["verdict"] != 0).to(device), {})
                report.tick(out)
            ppo.compute_returns(observations)
        losses, figures = ppo.update()
        copies.clock.mark("network")
        iteration += 1
        report.close(iteration, copies.levels, copies.clock.read(), losses, figures)
        if time.monotonic() - saved >= size["checkpoint"] * 60:
            save(run, iteration, ppo, copies, report, settings)
            saved = time.monotonic()
    save(run, iteration, ppo, copies, report, settings)
