import json

from loop.folder import written
from policy.judge import REASONS


class Report:
    """What a run did, iteration by iteration (D353), rewritten whole at each checkpoint since the mounted bucket can't
    append: the newest level open, its step and the turn, the jobs that ended by level and how many were done, the
    newest level's by the step they started at (D376), every level's set-downs, started at a step up to `first` (D441),
    why the rest failed, over every job and by step, the jobs
    that had a tick of delay (D349), the mean score a job by part, each part's seconds a tick (D346), and the loop's
    losses and figures."""

    def __init__(self, path):
        self.path = path
        self.iterations = json.loads(path.read_text())["iterations"] if path.exists() else []
        self.running = None
        self.fresh()

    def fresh(self):
        self.jobs, self.steps, self.reasons, self.parts, self.ended, self.ticks = {}, {}, {}, {}, 0, 0
        self.delayed = {"done": 0, "ended": 0}

    def tick(self, out):
        """Adds a tick's score to each copy's job, and the jobs that ended on it to the iteration."""
        self.running = {name: part + (self.running[name] if self.running else 0) for name, part in out["score"].items()}
        ended = out["ended"]
        keys = ("levels", "steps", "verdicts", "reasons", "delays")
        for level, step, verdict, reason, delay in zip(*(ended[key].tolist() for key in keys)):
            started = self.steps.setdefault((level, step), {"done": 0, "ended": 0, "reasons": {}})
            for jobs in (self.jobs.setdefault(str(level), {"done": 0, "ended": 0}), started,
                         *([self.delayed] if delay else [])):
                jobs["done"], jobs["ended"] = jobs["done"] + (verdict == 1), jobs["ended"] + 1
            if REASONS[reason]:
                for reasons in (self.reasons, started["reasons"]):
                    reasons[REASONS[reason]] = reasons.get(REASONS[reason], 0) + 1
        for name, running in self.running.items():
            self.parts[name] = self.parts.get(name, 0.0) + float(running[ended["copies"]].sum())
            running[ended["copies"]] = 0
        self.ended, self.ticks = self.ended + len(ended["copies"]), self.ticks + 1

    def close(self, iteration, levels, times, losses, figures):
        """Ends an iteration's entry."""
        newest = levels.open[-1] + 1
        steps = {str(step): jobs for (level, step), jobs in sorted(self.steps.items()) if level == newest}
        setdowns = {}
        for (level, step), jobs in self.steps.items():
            if step <= levels.settings["first"]:
                one = setdowns.setdefault(str(level), {"done": 0, "ended": 0})
                one["done"], one["ended"] = one["done"] + jobs["done"], one["ended"] + jobs["ended"]
        self.iterations.append({
            "iteration": iteration, "level": newest, "step": levels.step, "turn": levels.turn, "jobs": self.jobs,
            "steps": steps, "setdowns": setdowns, "delayed": self.delayed, "reasons": self.reasons,
            "score": {name: total / max(self.ended, 1) for name, total in self.parts.items()},
            "tick": {part: seconds / self.ticks for part, seconds in times.items()}, "losses": losses,
            "figures": figures})
        self.fresh()

    def write(self):
        written(self.path, lambda path: path.write_text(json.dumps({"iterations": self.iterations})))
