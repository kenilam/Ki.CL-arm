"""Writes the tolerance of each part that has candidates (D278, D287): its mirror run in float64 and
in float32 over the part's candidate inputs, ten times the largest gap in each quantity it is
measured on, kept beside the other parts' in tolerances.json."""
import json

import torch

from cases import files, judge, limiter, observation, rays, suction, tick

PARTS = {"judge": judge, "limiter": limiter, "observation": observation, "rays": rays, "suction": suction,
         "tick": tick}


def gaps(part, inputs):
    wide, narrow = (part.quantities(part.tensors(inputs, dtype)) for dtype in (torch.float64, torch.float32))
    return {key: float((wide[key] - narrow[key].double()).abs().max()) for key in wide}


def measure(part, inputs):
    return {key: 10 * gap for key, gap in gaps(part, inputs).items()}


if __name__ == "__main__":
    measured = {
        name: measure(part, [one["input"] for one in json.loads((files.CANDIDATES / f"{name}.json").read_text())])
        for name, part in PARTS.items()
        if (files.CANDIDATES / f"{name}.json").exists()
    }
    kept = files.tolerances() if (files.FOLDER / "tolerances.json").exists() else {}
    files.FOLDER.mkdir(parents=True, exist_ok=True)
    (files.FOLDER / "tolerances.json").write_text(json.dumps({**kept, **measured}, indent=2) + "\n")
    print(json.dumps(measured))
