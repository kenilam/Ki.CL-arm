import gzip
import json

from tests import reference
from policy.numbers import NUMBERS
from policy.set import Set
from tests.copies import Copies

WHOLE = json.loads((reference.FOLDER / "cells.json").read_text())
SOURCE = (reference.FOLDER / "cells.xml").read_text()
CELLS = [one["cell"] for one in WHOLE["cells"]]
OURS = [{output["at"]: output for output in one["outputs"]} for one in WHOLE["cells"]]
MOMENTS = sorted(OURS[0])
# The last copy holds one cell for 16 ticks, then takes another while the rest go on, so from then on its moments have to be those of the copy that took that cell at the start (D336, D346).
AGAIN = {"copy": len(CELLS), "held": 0, "given": 2, "at": 16 * NUMBERS["steps"] * NUMBERS["tick"]}
LATER = {moment: round(moment + AGAIN["at"], 6) for moment in MOMENTS}


def finished(folder, counted=len):
    """The reference cells as a finished set in `folder`, as the cells writer leaves one (D304), in two task files,
    each counted in the index by `counted`."""
    (folder / "cells").mkdir(parents=True)
    halves = [CELLS[:2], CELLS[2:]]
    for task, one in enumerate(halves):
        with gzip.open(folder / "cells" / f"{task}.json.gz", "wt") as file:
            json.dump(one, file)
    files = [{"file": f"cells/{task}.json.gz", "cells": counted(one)} for task, one in enumerate(halves)]
    (folder / "index.json").write_text(json.dumps({"build": "reference", "names": WHOLE["names"], "files": files}))
    (folder / "scene.xml").write_text(SOURCE)
    return folder


def run():
    """The reference cells played in copies through the set's own path, each kept compressed and parsed as a copy takes it (D345)."""
    copies = Copies(Set(SOURCE, WHOLE["names"], CELLS), len(CELLS) + 1)
    first = {**{copy: copy for copy in range(len(CELLS))}, AGAIN["copy"]: AGAIN["held"]}
    return copies.play({0: first, AGAIN["at"]: {AGAIN["copy"]: AGAIN["given"]}}, sorted({*MOMENTS, *LATER.values()}))


def ours(one):
    """One of our engine's bodies in MuJoCo's axes, as the scene reads a pose."""
    at, turn = one["at"], one["quaternion"]
    return {"at": [at["z"], at["x"], at["y"]], "turn": [turn["w"], turn["z"], turn["x"], turn["y"]]}
