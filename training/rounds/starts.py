import gzip
import json

from loop.folder import written

STARTS = ("place", "near", "far", "last")
LAST = 4


def lines(path):
    """The cells of a file, one a line."""
    with gzip.open(path, "rt") as file:
        return [json.loads(line) for line in file]


def keep(path, cells):
    """Writes `cells` one a line, so the engine reads them one at a time: a set's file is too long for it whole."""
    def write(temporary):
        with gzip.open(temporary, "wt", compresslevel=1) as file:
            file.writelines(json.dumps(cell, separators=(",", ":")) + "\n" for cell in cells)
    path.parent.mkdir(parents=True, exist_ok=True)
    written(path, write)


def start(cell, marks):
    """Which start a lesson can be given from a cell is: the first mark its case is within of its spot (D418), else
    `last`, the start of the rules arm's last move into the spot, a job's fourth cell from its end; or None."""
    spot, held = cell["difficulty"]["distances"]["spot"], cell["arm"]["holding"]
    if spot is None or held is None or held != cell["goal"]["case"]:
        return None
    return next((name for name, mark in zip(STARTS, marks) if spot <= mark),
                "last" if cell["job"]["step"] == LAST else None)


def starts(source, path, marks):
    """Keeps from a set's file the cells first lessons start from, an arm holding its case on its last move or nearer."""
    with gzip.open(source, "rt") as file:
        keep(path, [cell for cell in json.load(file) if start(cell, marks)])


def grouped(files, marks):
    groups = {name: [] for name in STARTS}
    for path in files:
        for cell in lines(path):
            groups[start(cell, marks)].append(cell)
    return groups


def evenly(files, marks, count):
    """`count` cells of each start spread evenly over `files`, or every one where there are fewer."""
    return {name: cells[:: max(1, len(cells) // count)][:count] for name, cells in grouped(files, marks).items()}


def drawn(files, marks, count, generator):
    """`count` cells of each start drawn from `files`, each once, or every one where there are fewer."""
    return [cells[at] for cells in grouped(files, marks).values()
            for at in generator.choice(len(cells), min(count, len(cells)), replace=False)]
