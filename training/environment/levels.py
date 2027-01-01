import numpy as np

from environment.bar import Bar
from environment.level import LEVELS, level


class Levels:
    """Where new jobs come from and when training steps (D348, D349, D376). A new job is drawn from the newest level
    open with the chance `newest`, and otherwise from one of the levels before it, each alike, then a job of that level
    evenly. Inside the newest level a ladder steps back from each job's end. It opens at the step `first`, where a job
    starts evenly at any step up to it and each of them has to pass the bar (D418, D441); past it a job starts at the
    newest step with the chance `newest`, and otherwise evenly over the steps passed, one with fewer steps at its goal's
    start; earlier levels' jobs start at their goal's start. Once the bar is passed, the ladder steps back; past its last
    step, every job at its goal's start, the ranges take their turn, and the next pass opens the next level at its first
    step. Each step starts the bar's count again, and a level with no jobs is passed over.
    Wherever the ladder is, `setdowns` of the new jobs start at a step up to `first` in any level, each alike (D441)."""

    def __init__(self, levels, steps, settings, generator):
        levels, steps = np.asarray(levels), np.asarray(steps)
        self.jobs = [np.flatnonzero(levels == one) for one in range(1, LEVELS + 1)]
        self.last = np.array([steps[jobs].max() if len(jobs) else 1 for jobs in self.jobs])
        self.open = [next(at for at, jobs in enumerate(self.jobs) if len(jobs))]
        self.settings, self.generator = settings, generator
        self.step, self.turn, self.turned = settings["first"], 0, False
        self.bar = Bar(settings)
        self.bar.start(self.counted())

    @classmethod
    def of(cls, cells, settings, generator):
        """The levels of a set's jobs, each from its goal's-start cell, and how many steps each job has (D382). A job
        whose goal holds no case, going back to rest, gets no level, so it's never drawn (D383)."""
        jobs = cells.jobs
        starts = [cells.difficulty[job[-1]] for job in jobs]
        levels = [level(start) if start["distances"]["case"] is not None else 0 for start in starts]
        return cls(levels, [len(job) for job in jobs], settings, generator)

    def draw(self, count):
        """`count` new jobs, with the level each came from, counted from 1, and the step it starts at, counted from its
        end."""
        earlier, newest = self.open[:-1], self.open[-1]
        fresh = self.generator.random(count) < self.settings["newest"]
        picked = self.generator.choice(earlier, count) if earlier else np.full(count, newest)
        kept = self.generator.random(count) < self.settings["setdowns"]
        every = self.generator.choice([at for at, jobs in enumerate(self.jobs) if len(jobs)], count)
        levels = np.where(kept, every, np.where(fresh, newest, picked))
        jobs = np.array([self.generator.choice(self.jobs[at]) for at in levels], int)
        opening = self.step == self.settings["first"]
        top = (self.generator.random(count) < self.settings["newest"]) & (not opening)
        passed = self.generator.integers(1, self.step + opening, count)
        steps = np.where(levels == newest, np.where(top, self.step, passed), self.last[levels])
        return jobs, levels + 1, np.where(kept, self.generator.integers(1, self.settings["first"] + 1, count), steps)

    def record(self, levels, steps, done):
        """Counts the jobs that ended, by the level each came from, the step it started at and whether it was done."""
        newest = np.asarray(levels) == self.open[-1] + 1
        self.bar.count(np.asarray(steps)[newest].tolist(), np.asarray(done)[newest].tolist())
        if self.bar.passed():
            self.advance()

    def counted(self):
        return range(1, self.step + 1) if self.step == self.settings["first"] else [self.step]

    def state(self):
        """What a checkpoint keeps of the levels (D353, D376)."""
        return {"open": self.open, "step": self.step, "turn": self.turn, "turned": self.turned,
                "bar": self.bar.state()}

    def load(self, state):
        self.open, self.step, self.turn, self.turned = state["open"], state["step"], state["turn"], state["turned"]
        self.bar.load(state["bar"])

    def advance(self):
        later = [at for at in range(self.open[-1] + 1, LEVELS) if len(self.jobs[at])]
        if self.step < self.last[self.open[-1]]:
            self.step += 1
        elif not self.turned:
            self.turn, self.turned = self.turn + 1, True
        elif later:
            self.open, self.step, self.turned = [*self.open, later[0]], self.settings["first"], False
        self.bar.start(self.counted())
