import json
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).parents[2]
NUMBERS = 6


def record(cells, lessons, moving):
    """Has our engine play the rules arm's last moves from each of `cells`, and write what the policy would read each
    tick beside the move, and how the lessons ended (D441, D447); `moving` when the cells are a copy's states."""
    subprocess.run(["yarn", "run", "lessons", "--cells", str(cells), "--lessons", str(lessons),
                    *(["--moving"] if moving else [])], cwd=ROOT, check=True)


def read(paths):
    """The ticks of the lessons at `paths`, what the policy reads and then its six numbers in each row."""
    width = {json.loads(path.with_suffix(".json").read_text())["width"] for path in paths}
    if len(width) != 1:
        raise ValueError(f"lessons of {sorted(width)} numbers a tick don't fit together")
    return np.concatenate([np.fromfile(path, "<f4").reshape(-1, *width) for path in paths])
