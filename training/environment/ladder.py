import numpy as np

from environment.bar import Bar
from environment.level import level

# Level 5 is where the rules arm itself stopped or didn't finish, so it's practised and never tested (D486).
TESTED = 4


class Ladder:
    """Where new jobs come from and when training steps back (D376, D485, D486). A job to practise is drawn evenly from
    the set's jobs, whatever their level, that have a step `first`, or the longest job's last step when none do. The
    ladder steps back from each job's end. It opens at `first`, where a job starts evenly at any step up to it (D418);
    past it a job starts at the newest step with the chance `newest`, and otherwise evenly over the steps passed, one
    with fewer steps at its goal's start.
    Some copies test the policy while the rest practise: their jobs start at the newest step, on the floors held back,
    `unseen` of them, which are never practised. A set of too few floors to hold one back is tested on what it
    practises. Once the tests pass, the ladder steps back; past its last step, every job at its goal's start, each pass
    gives the ranges a turn (D349)."""

    def __init__(self, levels, steps, floors, settings, generator):
        self.level, steps = np.asarray(levels), np.asarray(steps)
        drawn = self.level > 0
        whole = drawn & (steps >= min(settings["first"], steps[drawn].max()))
        names = np.unique(floors)
        # A seed of its own, so every run of a set holds the same floors back.
        held = np.random.default_rng(0).permutation(names)[: round(len(names) * settings["unseen"])]
        unseen = np.isin(floors, held)
        self.practised = np.flatnonzero(whole & ~unseen)
        self.tested = np.flatnonzero(whole & unseen & (self.level <= TESTED)) if len(held) else self.practised
        self.last, self.settings, self.generator = int(steps[whole].max()), settings, generator
        self.step, self.turn, self.bar = settings["first"], 0, Bar(settings)

    @classmethod
    def of(cls, cells, settings, generator):
        """The ladder over a set's jobs, each job's level and floor from its goal's-start cell (D382). A job whose goal
        holds no case, going back to rest, gets no level, so it's never drawn (D383)."""
        starts = [job[-1] for job in cells.jobs]
        measures = [cells.difficulty[at] for at in starts]
        levels = [level(one) if one["distances"]["case"] is not None else 0 for one in measures]
        return cls(levels, [len(job) for job in cells.jobs], [cells.floors[at] for at in starts], settings, generator)

    def draw(self, tests):
        """A new job for each of `tests`, whether its copy tests, with the job's level and the step it starts at,
        counted from its end."""
        count, opening = len(tests), self.step == self.settings["first"]
        jobs = np.where(tests, self.generator.choice(self.tested, count), self.generator.choice(self.practised, count))
        newest = (self.generator.random(count) < self.settings["newest"]) & (not opening)
        passed = self.generator.integers(1, self.step + opening, count)
        return jobs, self.level[jobs], np.where(tests | newest, self.step, passed)

    def record(self, tests, steps, done):
        """Counts the tests that ended, by the step each started at and whether it was done."""
        self.bar.count(np.asarray(done)[np.asarray(tests, bool) & (np.asarray(steps) == self.step)].tolist())
        if self.bar.passed():
            self.step, self.turn = (self.step + 1, self.turn) if self.step < self.last else (self.step, self.turn + 1)
            self.bar = Bar(self.settings)

    def state(self):
        """What a checkpoint keeps of the ladder (D353, D376)."""
        return {"step": self.step, "turn": self.turn, "bar": self.bar.state()}

    def load(self, state):
        self.step, self.turn = state["step"], state["turn"]
        self.bar.load(state["bar"])
