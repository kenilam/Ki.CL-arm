"""Writes each part's tolerance (D278, D287): its mirror run in float64 and in float32 over the
part's candidate inputs, ten times the largest gap in what each of its bars is set on."""
import json

import torch

from cases import files, suction

PARTS = {"suction": suction}


def measure(part, inputs):
    wide, narrow = (part.bars(part.tensors(inputs, dtype)) for dtype in (torch.float64, torch.float32))
    return {bar: 10 * float((wide[bar] - narrow[bar].double()).abs().max()) for bar in wide}


if __name__ == "__main__":
    measured = {
        name: measure(part, [one["input"] for one in json.loads((files.CANDIDATES / f"{name}.json").read_text())])
        for name, part in PARTS.items()
    }
    files.FOLDER.mkdir(parents=True, exist_ok=True)
    (files.FOLDER / "tolerances.json").write_text(json.dumps(measured, indent=2) + "\n")
    print(json.dumps(measured))
