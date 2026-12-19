import json

from tests import reference
from tests.copies import Copies

WHOLE = json.loads((reference.FOLDER / "cells.json").read_text())
SOURCE = (reference.FOLDER / "cells.xml").read_text()
CELLS = [one["cell"] for one in WHOLE["cells"]]
OURS = [{output["at"]: output for output in one["outputs"]} for one in WHOLE["cells"]]
MOMENTS = sorted(OURS[0])
# The last copy holds one cell for a while before it's given another, so its outputs have to be those of the copy given that cell (D336).
AGAIN = {"copy": len(CELLS), "held": 0, "given": 2, "seconds": 0.5}


def run():
    copies = Copies(SOURCE, WHOLE["names"], len(CELLS) + 1)
    first = {**dict(enumerate(CELLS)), AGAIN["copy"]: CELLS[AGAIN["held"]]}
    copies.play(first, [AGAIN["seconds"]])
    return copies.play({**dict(enumerate(CELLS)), AGAIN["copy"]: CELLS[AGAIN["given"]]}, MOMENTS)


def ours(one):
    """One of our engine's bodies in MuJoCo's axes, as the scene reads a pose."""
    at, turn = one["at"], one["quaternion"]
    return {"at": [at["z"], at["x"], at["y"]], "turn": [turn["w"], turn["z"], turn["x"], turn["y"]]}
