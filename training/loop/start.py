import torch

from environment.copies import Copies
from loop import checkpoint, copied, status
from loop.folder import Run, folder, variable
from loop.networks import batch, networks
from policy.set import Set


def start(given):
    """A run's folder, its copies and its networks, each start phase said as it ends (D379); the iteration the run
    goes on from."""
    settings = given["settings"]
    size, device = settings["run"], settings["run"]["device"]
    cells = Set.read(folder("ARM_CELLS_FOLDER", given["set"]))
    status.phase(f"Set {given['set']} read, {len(cells)} cells")
    kept = {**settings, "run": {key: value for key, value in size.items() if key != "hours"}}
    copy, taught = copied.read(given["copy"])
    record = {"set": given["set"], "build": cells.build, "copy": copy, "commit": variable("ARM_TRAINING_COMMIT"),
              "profile": given["profile"], "overrides": given["overrides"], "settings": kept}
    run = Run(folder("ARM_RUNS_FOLDER", given["run"]), record, size["kept"])
    torch.manual_seed(size["seed"])
    copies = Copies(cells, size["copies"], device, settings, size["seed"])
    status.phase(f"Copies built, {size['copies']}")
    practised = batch(copies.observations(), device)[: copies.practising]
    ppo = networks(practised, copies.practising, settings["loop"], device)
    if taught:
        copied.load(ppo, taught)
    iteration = checkpoint.resume(run.newest(), ppo, copies)
    status.phase(f"Networks resumed at iteration {iteration}" if iteration else
                 f"Networks built from {copy['name']}'s {copy['file']}" if copy else "Networks built")
    return run, copies, ppo, iteration
