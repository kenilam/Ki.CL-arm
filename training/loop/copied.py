import hashlib

import torch

from loop.folder import folder

SPREAD = "distribution.std_param"


def read(name):
    """The copy of the rules arm the rounds `name` wrote (D448): what a run keeps of where it started, then the copy's
    weights. Neither when a run starts from fresh weights."""
    if name is None:
        return None, None
    path = folder("ARM_RUNS_FOLDER", name) / "copy.pt"
    if not path.exists():
        raise SystemExit(f"no copy to start from at {path}")
    copy = torch.load(path, map_location="cpu", weights_only=False)
    return {"name": name, "commit": copy["commit"], "hash": hashlib.sha256(path.read_bytes()).hexdigest()}, copy["policy"]


def load(actor, weights):
    """Gives the policy a copy's weights and leaves it the run's own spread: a copy is fitted without one."""
    actor.load_state_dict({**weights, SPREAD: actor.state_dict()[SPREAD]})
