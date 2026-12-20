import json
from pathlib import Path

from policy.scene import Scene

FOLDER = Path(__file__).parents[1] / "arm"
WHOLE = json.loads((FOLDER / "reference.json").read_text())
SMALL = WHOLE["small"]
TICK = WHOLE["tick"]
XML = {name: (FOLDER / f"{name}.xml").read_text() for name in ("small", "full")}
NUMBERS = json.loads((FOLDER / "numbers.json").read_text())


def started(worlds):
    """The small scene in `worlds` copies, each standing as our engine built it."""
    scene = Scene(XML["small"], worlds, "cpu")
    scene.start(SMALL["qpos"], XML["small"])
    return scene
