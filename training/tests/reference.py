import json
from pathlib import Path

FOLDER = Path(__file__).parents[1] / "arm"
WHOLE = json.loads((FOLDER / "reference.json").read_text())
SMALL = WHOLE["small"]
TICK = WHOLE["tick"]
XML = {name: (FOLDER / f"{name}.xml").read_text() for name in ("small", "full")}
NUMBERS = json.loads((FOLDER / "numbers.json").read_text())
