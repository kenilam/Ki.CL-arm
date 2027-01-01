import hashlib
import json

import torch

from loop.folder import checkpoints, folder

SPREAD = "distribution.std_param"


def read(name):
    """The policy a run starts from: the copy of the rules arm the rounds `name` wrote (D448), or what the run `name` had
    learned by its newest checkpoint. What the new run keeps of where it started, then the weights; neither when it
    starts from fresh ones."""
    if name is None:
        return None, None
    root = folder("ARM_RUNS_FOLDER", name)
    path = next(reversed(checkpoints(root)), root / "copy.pt")
    if not path.exists():
        raise SystemExit(f"no copy or checkpoint to start from in {root}")
    kept = torch.load(path, map_location="cpu", weights_only=False)
    made = kept if path.name == "copy.pt" else json.loads((root / "run.json").read_text())
    return {"name": name, "file": path.name, "commit": made["commit"],
            "hash": hashlib.sha256(path.read_bytes()).hexdigest()}, kept.get("policy", kept.get("actor_state_dict"))


def load(actor, weights):
    """Gives the policy the weights it starts from and leaves it the run's own spread: a copy is fitted without one."""
    actor.load_state_dict({**weights, SPREAD: actor.state_dict()[SPREAD]})
