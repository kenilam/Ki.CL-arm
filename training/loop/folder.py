import json
import os
from datetime import datetime, timezone
from pathlib import Path

import torch

SAME = ("set", "build", "commit", "copy", "settings")


def variable(name):
    """The environment's `name`, which must be set."""
    value = os.environ.get(name)
    if not value:
        raise SystemExit(f"{name} is not set")
    return value


def written(path, write):
    """Writes `path` through `write` under a temporary name beside it, then renames it, so a run cut while saving
    leaves the last whole file (D378)."""
    temporary = path.with_name(f"{path.name}.tmp")
    write(temporary)
    temporary.replace(path)


def folder(name, under):
    """`under` in the folder the environment's `name` gives, as the cells writer finds its own (D341)."""
    return Path(variable(name)) / under


def checkpoints(root):
    """A run's checkpoints, the newest last; none for a folder that isn't a run's."""
    return sorted((root / "checkpoints").glob("*.pt"), key=lambda path: int(path.stem))


class Run:
    """A run's folder (D353): `run.json` written once at its start, then the newest `kept` checkpoints, the report and
    the weights. A run whose folder exists goes on from its newest checkpoint, and only with the same set, the same
    engine build, the same commit, the same copy it started from and the same settings; the hours are each execution's
    own."""

    def __init__(self, root, record, kept):
        self.root, self.kept, self.checkpoints = root, kept, root / "checkpoints"
        path = root / "run.json"
        if path.exists():
            changed = [key for key in SAME if json.loads(path.read_text()).get(key) != record[key]]
            if changed:
                raise SystemExit(f"run {root.name} differs from how it was started: {', '.join(changed)}")
            return
        self.checkpoints.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps({**record, "started": datetime.now(timezone.utc).isoformat()}, indent=2))

    def saved(self):
        return checkpoints(self.root)

    def newest(self):
        """Read on the CPU wherever it was saved, since torch takes a generator's state only as a CPU tensor; loading
        the networks puts them back on the run's device."""
        saved = self.saved()
        return torch.load(saved[-1], map_location="cpu", weights_only=False) if saved else None

    def save(self, iteration, state):
        written(self.checkpoints / f"{iteration}.pt", lambda path: torch.save(state, path))
        for old in self.saved()[: -self.kept]:
            old.unlink()
