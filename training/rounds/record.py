import json

from loop.folder import written


class Record:
    """A folder of rounds: `rounds.json` names what they were made from, then every copy with how it did on the held
    cells. Each step's files are kept, so rounds stopped part way go on from the last step finished, and only from the
    same set, engine build, commit and settings."""

    def __init__(self, root, given):
        self.root, self.path = root, root / "rounds.json"
        root.mkdir(parents=True, exist_ok=True)
        kept = json.loads(self.path.read_text()) if self.path.exists() else {**given, "copies": []}
        changed = [key for key in given if kept[key] != given[key]]
        if changed:
            raise SystemExit(f"rounds {root.name} differ from how they were started: {', '.join(changed)}")
        self.kept, self.copies = kept, kept["copies"]
        self.write()

    def write(self):
        written(self.path, lambda path: path.write_text(json.dumps(self.kept, indent=2)))

    def add(self, copies):
        self.copies += copies
        self.write()

    def best(self, copies):
        """The copy that set the most cases down. How well a copy fits its lessons doesn't say how it plays, and one
        fit differs from the next by its seed alone, so copies are only ever compared by playing."""
        return max(copies, key=lambda copy: sum(copy["done"].values()))
