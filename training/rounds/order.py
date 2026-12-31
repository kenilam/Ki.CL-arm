import json

import torch

from loop.folder import folder, variable, written
from loop.status import phase
from rounds.record import Record
from rounds.run import Rounds


def order(given):
    """The rounds in order (D448), going on from the last one finished: round 0 fits the first copies, and each round
    after teaches the last round's best. The best copy of them all is written as `copy.pt`, with what it was made
    from, the rounds and seed it came from and how it did."""
    source = folder("ARM_CELLS_FOLDER", given["set"])
    index = json.loads((source / "index.json").read_text())
    made = {"set": given["set"], "build": index["build"], "commit": variable("ARM_TRAINING_COMMIT"),
            "settings": given["settings"]}
    record = Record(folder("ARM_RUNS_FOLDER", given["name"]), made)
    rounds = Rounds(source, index, record, given["settings"])
    taught = rounds.first()
    for at in range(given["rounds"] + 1):
        if at:
            taught += rounds.after(at, record.best([copy for copy in record.copies if copy["round"] == at - 1]))
        if not any(copy["round"] == at for copy in record.copies):
            record.add(rounds.fitted(at, taught))
    best = record.best(record.copies)
    weights = torch.load(record.root / best["file"])
    written(record.root / "copy.pt", lambda path: torch.save({"policy": weights, **best, **made}, path))
    phase(f"Best: round {best['round']}, seed {best['seed']}, {sum(best['done'].values())} of {sum(best['of'].values())} done")
