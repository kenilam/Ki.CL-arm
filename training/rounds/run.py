from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from multiprocessing import get_context

import torch

from environment.settings import SETTINGS
from loop.folder import written
from loop.status import phase
from policy.numbers import NUMBERS
from rounds import lessons, starts, tasks
from rounds.fit import fit, waits


class Rounds:
    """Copies of the rules arm, a round at a time (D441, D447, D448). The first are fitted on lessons from the set's
    own cells on the rules arm's last move. Each round after plays the last round's best copy, has the rules arm go on
    from the states it reached, and fits again on every lesson so far. The set's last `held` files are never fitted on:
    every copy is tried on cells from them."""

    def __init__(self, source, index, record, settings):
        self.source, self.record, self.root, self.settings = source, record, record.root, settings
        within, given = settings["within"], index["settings"]
        # A cell is taken on the first tick inside its mark, so its measure is the mark's or a hair under (D418).
        self.marks = [NUMBERS["judge"]["drift"]["distance"], given["near"] + within, given["far"] + within]
        files = [self.source / one["file"] for one in index["files"]]
        self.files = {path: self.root / "cells" / "first" / f"{at}.jsonl.gz" for at, path in enumerate(files)}
        kept = list(self.files.values())
        self.taught, self.held = kept[: -settings["held"]], kept[-settings["held"] :]
        self.pool = ProcessPoolExecutor(settings["workers"], get_context("spawn"))

    def each(self, work, given):
        """`work` on each of `given` that has no file yet, `workers` at once in processes of their own."""
        for done in [self.pool.submit(work, *one) for one in given]:
            done.result()

    def lessons(self, cells, moving):
        """Has the engine record a lesson file for each file of `cells`, but for those already there."""
        paths = {path: self.root / "lessons" / path.parent.name / path.name.replace(".jsonl.gz", ".f32") for path in cells}
        left = [(path, to, moving) for path, to in paths.items() if not to.with_suffix(".json").exists()]
        for _, to, _ in left:
            to.parent.mkdir(parents=True, exist_ok=True)
        with ThreadPoolExecutor(self.settings["workers"]) as pool:
            list(pool.map(lambda one: lessons.record(*one), left))
        return list(paths.values())

    def first(self):
        self.each(starts.starts, [(source, path, self.marks) for source, path in self.files.items() if not path.exists()])
        phase(f"Cells on the last move kept from {len(self.files)} files")
        return self.lessons(self.taught, False)

    def after(self, at, copy):
        """The lessons round `at` adds, from the states `copy` reached."""
        workers = min(self.settings["workers"], len(self.taught))
        paths = [self.root / "cells" / f"round-{at}" / f"{one}.jsonl.gz" for one in range(workers)]
        self.each(tasks.wander, [(self.source, self.taught[one::workers], self.marks, self.root / copy["file"],
                                  [at, one], self.settings, path) for one, path in enumerate(paths) if not path.exists()])
        phase(f"Round {at}: {copy['file']} played")
        return self.lessons(paths, True)

    def fitted(self, at, taught):
        """A copy a seed fitted on `taught`, each tried on the held cells."""
        paths = [self.root / "copies" / f"{at}-{seed}.pt" for seed in range(self.settings["seeds"])]
        (self.root / "copies").mkdir(exist_ok=True)
        if not all(path.exists() for path in paths):
            rows = torch.from_numpy(lessons.read(taught))
            rows = rows[~waits(rows, self.settings["wait"])]
            for seed, path in enumerate(paths):
                if not path.exists():
                    weights = fit(rows, seed, SETTINGS["loop"], self.settings["fit"])
                    written(path, lambda temporary: torch.save(weights, temporary))
                    phase(f"Round {at}: seed {seed} fitted on {len(rows)} ticks")
        tests = starts.evenly(self.held, self.marks, self.settings["tests"])
        tried = [self.pool.submit(tasks.tried, self.source, tests, path, self.settings["threads"]) for path in paths]
        copies = [{"round": at, "seed": seed, "file": f"copies/{path.name}", **one.result()}
                  for seed, (path, one) in enumerate(zip(paths, tried))]
        for copy in copies:
            phase(f"Round {at}, seed {copy['seed']}: {sum(copy['done'].values())} of {sum(copy['of'].values())} done, {copy['done']}")
        return copies
