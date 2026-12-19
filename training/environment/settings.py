import json
from pathlib import Path

# A run's committed settings (D357): the score's weights, the levels' bar, the ranges and the delay, and what the
# judging network reads.
SETTINGS = json.loads((Path(__file__).parents[1] / "settings.json").read_text())
