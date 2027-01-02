import numpy as np
import torch

from environment import ranges
from environment.started import started
from policy import load
from policy.cell import write
from policy.goal import goal
from policy.read import SENSED

VALUES = ("friction", "kp", "kv", "delay")


class Jobs:
    """What each copy's job holds beside its world: the cell's ids for the stock's bodies it uses, its goal's case by
    id and by its name in the stock, the level its cell came from, its values and delay (D349), the valve as the
    controller has it, each motor's lead, its kv over kp, and whether its released case has come to rest (D393)."""

    def __init__(self, copies):
        self.copies, stock, count = copies, copies.stock, copies.scene.worlds
        joints = len(copies.scene.arm_q[0])
        self.sensed = [load.same(name) for kind in SENSED for name in stock.kinds[kind]]
        self.cases = {load.same(name): name for name in stock.kinds["cases"]}
        self.labels, self.aims, self.goals = [{}] * count, [None] * count, [None] * count
        self.level, self.step, self.vacuum = np.zeros(count, int), np.zeros(count, int), np.zeros(count)
        self.lead = np.zeros((count, joints))
        self.rested = torch.zeros(count, dtype=torch.bool)
        self.values = {"friction": np.ones(count), "kp": np.ones((count, joints)), "kv": np.ones((count, joints)),
                       "delay": np.zeros(count, bool)}

    def take(self, worlds):
        """Writes a new job into each of `worlds` in one batch (D335): a job drawn from the ladder and its cell at the
        step drawn, or its goal's start when it has fewer (D376, D382), values drawn at the ranges' turn, and the cell's
        first record stood. Gives the jobs' goals as the tick's halves take them, and what each carries into its first
        tick beside where it stands."""
        copies, stock = self.copies, self.copies.stock
        drawn, levels, steps = copies.ladder.draw(worlds >= copies.practising)
        jobs = [copies.set.jobs[at] for at in drawn]
        cells = [copies.set.cell(job[min(step, len(job)) - 1]) for job, step in zip(jobs, steps)]
        values = ranges.draw(copies.ladder.turn, len(worlds), len(stock.kinds["cases"]), self.lead.shape[1],
                             copies.settings, copies.generator)
        given = {world: {key: value[at] for key, value in values.items()} for at, world in enumerate(worlds)}
        placed = write(copies.scene, stock, copies.moving, dict(zip(worlds.tolist(), cells)), given)
        copies.moving.show(np.isin(np.arange(copies.scene.worlds), worlds))
        known = []
        for world, cell in zip(worlds.tolist(), cells):
            labels, aim = placed[world]["labels"], cell["goal"]["case"]
            self.labels[world], self.aims[world], self.vacuum[world] = labels, aim, cell["arm"]["vacuum"]
            self.goals[world] = next((self.cases[name] for name, id in labels.items() if id == aim and name in self.cases), None)
            known.append([labels.get(name) in cell["goal"]["known"] for name in self.sensed])
        self.level[worlds], self.step[worlds], self.rested[worlds] = levels, steps, False
        for key in VALUES:
            self.values[key][worlds] = values[key]
        mujoco, rows = copies.scene.model.mujoco, np.array([stock.actuators[world] for world in worlds])
        self.lead[worlds] = -mujoco.actuator_biasprm.numpy()[rows, 2] / mujoco.actuator_gainprm.numpy()[rows, 0]
        return goal([cell["goal"] for cell in cells], known, torch.float32), started(cells, copies)

    def rests(self, now):
        """The copies whose released case rests `now` for the first time in their job."""
        first = now & ~self.rested
        self.rested |= now
        return first

    def ended(self, verdict, reason):
        """The copies whose jobs ended on this tick, with the level each job came from, the step it started at, its
        verdict and reason, whether it had a tick of delay, and whether it was a test."""
        copies = np.flatnonzero(verdict.numpy())
        return {"copies": copies, "levels": self.level[copies].copy(), "steps": self.step[copies].copy(),
                "verdicts": verdict.numpy()[copies],
                "reasons": reason.numpy()[copies], "delays": self.values["delay"][copies].copy(),
                "tests": copies >= self.copies.practising}

    def read(self, heights=False):
        """Every copy read as its controller reads its world (D344), with the ids its cell and its records give, but
        for the heights unless asked, which the copies cast once a tick after its takes (D380)."""
        moving = self.copies.moving
        labels = [{**one, **moving.shown(world)} for world, one in enumerate(self.labels)]
        return self.copies.read(labels, self.aims, self.vacuum, heights=heights)
