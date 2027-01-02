import gzip
import json
import zlib
from pathlib import Path


def pack(cell):
    return zlib.compress(json.dumps(cell, separators=(",", ":")).encode())


def job(cell):
    """The job a cell belongs to, by its floor, queue, build, arm and goal's start time (D382), and its step."""
    origin = cell["origin"]
    name = json.dumps([origin["floor"], origin["queue"], origin["build"], origin["arm"], cell["job"]["start"]])
    return name, cell["job"]["step"]


class Set:
    """A set's cells, each kept as its own compressed bytes and parsed only as a copy takes it (D345), with each cell's
    measures, which its level comes from (D309, D348), the floor it was taken on, its job's cells by step from the end, the goal's start last
    (D382), the scene and names their copies are built from, and the engine's build that wrote a finished set, which a
    run names (D353)."""

    def __init__(self, source, names, cells):
        self.source, self.names = source, names
        self.packed, self.difficulty, self.steps, self.jobs, self.floors = [], [], [], [], []
        self.build = None
        self.add(cells)

    def add(self, cells):
        self.packed += [pack(cell) for cell in cells]
        self.difficulty += [cell["difficulty"] for cell in cells]
        self.steps += [job(cell) for cell in cells]
        self.floors += [json.dumps(cell["origin"]["floor"], sort_keys=True) for cell in cells]
        grouped = {}
        for at, (name, step) in enumerate(self.steps):
            grouped.setdefault(name, []).append((step, at))
        self.jobs = [[at for _, at in sorted(one)] for one in grouped.values()]

    @classmethod
    def read(cls, folder):
        """The set finished in `folder`, its task files read in turn so only one is ever parsed whole."""
        root = Path(folder)
        index = json.loads((root / "index.json").read_text())
        made = cls((root / "scene.xml").read_text(), index["names"], [])
        made.build = index["build"]
        for one in index["files"]:
            with gzip.open(root / one["file"], "rt") as file:
                cells = json.load(file)
            if len(cells) != one["cells"]:
                raise ValueError(f"{one['file']} holds {len(cells)} cells, the index says {one['cells']}")
            made.add(cells)
        return made

    def __len__(self):
        return len(self.packed)

    def cell(self, at):
        return json.loads(zlib.decompress(self.packed[at]))
