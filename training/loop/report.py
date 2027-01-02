import json

from loop.folder import written
from policy.judge import REASONS


def none():
    return {"done": 0, "ended": 0}


def add(jobs, verdict):
    """Counts a job that ended."""
    jobs["done"], jobs["ended"] = jobs["done"] + (verdict == 1), jobs["ended"] + 1


class Report:
    """What a run did, iteration by iteration (D353), rewritten whole at each checkpoint since the mounted bucket can't
    append: the ladder's step and turn, the practised jobs that ended and how many were done, by level, by the step
    they started at (D376), and by level at the newest step (D485), why the rest failed, over every job and by step, the
    jobs that had a tick of delay (D349), the tests of the newest step that ended, with how many have passed in a row
    (D486), the mean score a practised job by part, each part's seconds a tick (D346), and the loop's losses and
    figures."""

    def __init__(self, path):
        self.path = path
        self.iterations = json.loads(path.read_text())["iterations"] if path.exists() else []
        self.running = None
        self.fresh()

    def fresh(self):
        self.jobs, self.steps, self.reasons, self.parts, self.ended, self.ticks = {}, {}, {}, {}, 0, 0
        self.delayed, self.levels, self.tests = none(), {}, {}

    def tick(self, out):
        """Adds a tick's score to each copy's job, and the jobs that ended on it to the iteration."""
        self.running = {name: part + (self.running[name] if self.running else 0) for name, part in out["score"].items()}
        every, keys = out["ended"], ("levels", "steps", "verdicts", "reasons", "delays")
        for step, verdict in zip(every["steps"][every["tests"]].tolist(), every["verdicts"][every["tests"]].tolist()):
            add(self.tests.setdefault(step, none()), verdict)
        ended = {key: every[key][~every["tests"]] for key in ("copies", *keys)}
        for level, step, verdict, reason, delay in zip(*(ended[key].tolist() for key in keys)):
            started = self.steps.setdefault(str(step), {**none(), "reasons": {}})
            for jobs in (self.jobs.setdefault(str(level), none()), started,
                         self.levels.setdefault((step, level), none()), *([self.delayed] if delay else [])):
                add(jobs, verdict)
            if REASONS[reason]:
                for reasons in (self.reasons, started["reasons"]):
                    reasons[REASONS[reason]] = reasons.get(REASONS[reason], 0) + 1
        for name, running in self.running.items():
            self.parts[name] = self.parts.get(name, 0.0) + float(running[ended["copies"]].sum())
            running[every["copies"]] = 0
        self.ended, self.ticks = self.ended + len(ended["copies"]), self.ticks + 1

    def close(self, iteration, ladder, times, losses, figures):
        """Ends an iteration's entry."""
        newest = {str(level): jobs for (step, level), jobs in sorted(self.levels.items()) if step == ladder.step}
        self.iterations.append({
            "iteration": iteration, "step": ladder.step, "turn": ladder.turn, "jobs": self.jobs,
            "steps": dict(sorted(self.steps.items())), "newest": newest, "delayed": self.delayed,
            "reasons": self.reasons, "tests": {**self.tests.get(ladder.step, none()), "row": ladder.bar.row},
            "score": {name: total / max(self.ended, 1) for name, total in self.parts.items()},
            "tick": {part: seconds / self.ticks for part, seconds in times.items()}, "losses": losses,
            "figures": figures})
        self.fresh()

    def write(self):
        written(self.path, lambda path: path.write_text(json.dumps({"iterations": self.iterations})))
