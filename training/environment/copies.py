import numpy as np
import torch

from environment import levels, ranges
from environment.critic import Critic
from environment.jobs import Jobs
from environment.play import play
from environment.rows import rows
from environment.score import score
from environment.valve import valve
from policy.cast import Cast
from policy.moving import Moving
from policy.read import Read
from policy.scene import Scene
from policy.stock import Stock
from policy.tick import after, before, begin

KEPT = ("now", "measured")


class Copies:
    """Every copy playing jobs from a set's cells, a tick at a time (D343, D346). Each tick takes the policy's numbers,
    held a tick in a copy with delay, through the tick's second half, does the valve's event, ramps each joint's target
    over the tick's steps (D289), then reads and judges every copy and scores its tick (D347); every copy whose job
    ended takes a new one."""

    def __init__(self, cells, copies, device, settings, seed):
        self.set, self.settings, self.generator = cells, settings, np.random.default_rng(seed)
        self.scene = scene = Scene(cells.source, copies, device)
        self.stock = Stock(scene, cells.names)
        self.moving, self.read = Moving(scene, self.stock), Read(scene, self.stock, Cast(scene))
        self.levels = levels.Levels([levels.level(one) for one in cells.difficulty], settings["levels"], self.generator)
        self.jobs, self.critic = Jobs(self), Critic(self, settings["critic"])
        self.carried = self.weighed = self.goal = self.observation = None
        self.last, self.slow = torch.zeros(copies, self.jobs.lead.shape[1] + 1), torch.zeros(copies, dtype=torch.bool)
        self.take(np.arange(copies))

    def take(self, worlds):
        """Gives each of `worlds` a new job (D346, D348, D349) and reads it as the engine reads a goal as it starts; a
        verdict there waits for the copy's first tick."""
        goal = self.jobs.take(worlds)
        # A step of no time brings the taken copies' bodies and MuJoCo's geometry up to their cells; nothing moves.
        self.scene.step(0.0)
        self.reading = self.jobs.read()
        part = {key: value[worlds] for key, value in self.reading.items()}
        _, _, observation, carried, weighed = before(part, goal, begin(part))
        self.goal = rows(self.goal, worlds, goal)
        self.carried = rows(self.carried, worlds, carried)
        self.weighed = rows(self.weighed, worlds, {key: weighed[key] for key in KEPT})
        self.observation = rows(self.observation, worlds, {"policy": observation})
        self.last[worlds] = 0

    def step(self, numbers):
        """One tick of every copy on the policy's `numbers`: what the policy and the judging network read next, each
        copy's score by part, its verdict and reason, whether the limiter cut it, and the jobs that ended, with the
        level each came from."""
        jobs, delayed = self.jobs, torch.as_tensor(self.jobs.values["delay"]).unsqueeze(-1)
        acted, self.last = torch.where(delayed, self.last, numbers), numbers.clone()
        start, last_change = self.carried["target"], self.carried["change"]
        cut, self.carried = after(self.reading, acted, self.slow, self.carried)
        valve(self.scene, self.stock, self.carried["event"].numpy(), jobs.goals, self.read.held())
        jobs.vacuum = self.carried["open"].numpy().astype(float)
        play(self.scene, self.moving, start, self.carried["target"], jobs.lead)
        self.reading = jobs.read()
        verdict, reason, observation, self.carried, weighed = before(self.reading, self.goal, self.carried)
        parts = score(self.settings["score"], verdict, cut, weighed, self.weighed, self.carried["change"], last_change)
        self.weighed, self.observation = {key: weighed[key] for key in KEPT}, {"policy": observation}
        ended = np.flatnonzero(verdict.numpy())
        ending = {"copies": ended, "levels": jobs.level[ended].copy(), "verdicts": verdict.numpy()[ended],
                  "reasons": reason.numpy()[ended]}
        self.levels.record(ending["levels"], ending["verdicts"] == 1)
        if len(ended):
            self.take(ended)
        return {"observations": self.observations(), "score": parts, "verdict": verdict, "reason": reason, "cut": cut,
                "ended": ending}

    def observations(self):
        """What the policy reads, and beside it what the judging network reads (D350)."""
        return {"policy": self.observation["policy"], "critic": self.critic()}
