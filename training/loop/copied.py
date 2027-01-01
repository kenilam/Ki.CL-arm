import hashlib
import json

import torch

from loop.folder import checkpoints, folder

SPREAD = "distribution.std_param"


def read(name):
    """What a run starts from: the copy of the rules arm the rounds `name` wrote (D448), or the run `name`'s newest
    checkpoint. What the new run keeps of where it started, then the file as saved; neither when it starts from fresh
    weights."""
    if name is None:
        return None, None
    root = folder("ARM_RUNS_FOLDER", name)
    path = next(reversed(checkpoints(root)), root / "copy.pt")
    if not path.exists():
        raise SystemExit(f"no copy or checkpoint to start from in {root}")
    kept = torch.load(path, map_location="cpu", weights_only=False)
    made = kept if path.name == "copy.pt" else json.loads((root / "run.json").read_text())
    return {"name": name, "file": path.name, "commit": made["commit"],
            "hash": hashlib.sha256(path.read_bytes()).hexdigest()}, kept


def load(ppo, kept):
    """Gives the policy the weights it starts from and leaves it the run's own spread, since a copy is fitted without
    one. From a run, the judging network goes on too, with its own part of the optimiser's state, since a
    policy going on with a fresh one lost more of what it did (D448). The rates stay the new run's."""
    ppo.actor.load_state_dict({**kept.get("policy", kept.get("actor_state_dict")), SPREAD: ppo.actor.state_dict()[SPREAD]})
    if "critic_state_dict" in kept:
        ppo.critic.load_state_dict(kept["critic_state_dict"])
        own, saved = ppo.optimizer.state_dict(), kept["optimizer_state_dict"]["state"]
        judging = own["param_groups"][1]["params"]
        ppo.optimizer.load_state_dict({**own, "state": {at: saved[at] for at in judging}})
