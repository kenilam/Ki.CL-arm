import gzip
import json
import zlib
from pathlib import Path


def pack(cell):
    return zlib.compress(json.dumps(cell, separators=(",", ":")).encode())


class Set:
    """A set's cells, each kept as its own compressed bytes and parsed only as a copy takes it (D345), with each cell's
    measures, which its level comes from (D309, D348), the scene and names their copies are built from, and the
    engine's build that wrote a finished set, which a run names (D353)."""

    def __init__(self, source, names, cells):
        self.source, self.names = source, names
        self.packed = [pack(cell) for cell in cells]
        self.difficulty = [cell["difficulty"] for cell in cells]
        self.build = None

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
            made.packed += [pack(cell) for cell in cells]
            made.difficulty += [cell["difficulty"] for cell in cells]
        return made

    def __len__(self):
        return len(self.packed)

    def cell(self, at):
        return json.loads(zlib.decompress(self.packed[at]))
