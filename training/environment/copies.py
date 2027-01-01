import numpy as np
import torch

from environment.act import act
from environment.clock import Clock
from environment.critic import Critic
from environment.jobs import Jobs
from environment.levels import Levels
from environment.rows import rows
from environment.score import rested, score
from policy.cast import Cast
from policy.moving import Moving
from policy.observation import rays
from policy.read import Read
from policy.scene import Scene
from policy.stock import Stock
from policy.tick import before, begin

KEPT = ("now", "measured")


class Copies:
    """Every copy playing jobs from a set's cells, a tick at a time (D343, D346): the numbers, held a tick in a copy
    with delay, through the tick's second half, the valve and the ramped targets (D289), then every copy read, judged
    and scored (D347); a copy whose job ended takes a new one from the levels. The clock splits the time (D346)."""

    def __init__(self, cells, copies, device, settings, seed, levels=None):
        self.set, self.settings, self.generator = cells, settings, np.random.default_rng(seed)
        self.scene = scene = Scene(cells.source, copies, device)
        self.stock = Stock(scene, cells.names)
        self.moving, self.read = Moving(scene, self.stock), Read(scene, self.stock, Cast(scene))
        self.levels = levels or Levels.of(cells, settings["levels"], self.generator)
        self.jobs, self.critic, self.clock = Jobs(self), Critic(self, settings["critic"]), Clock()
        self.carried = self.weighed = self.goal = self.observation = None
        self.last, self.acceleration = (torch.zeros(copies, self.jobs.lead.shape[1] + extra) for extra in (1, 0))
        self.take(np.arange(copies))

    def take(self, worlds):
        """Gives each of `worlds` a new job (D346, D348, D349); a verdict on its first reading waits for its first tick."""
        goal, started = self.jobs.take(worlds)
        # A step of no time brings the taken copies' bodies and MuJoCo's geometry up to their cells; nothing moves.
        self.scene.step(0.0)
        self.reading = self.jobs.read()
        part = {key: value[worlds] for key, value in self.reading.items()}
        _, _, observation, carried, weighed = before(part, goal, {**begin(part), **started, "slow_at": part["pad_at"]})
        self.goal = rows(self.goal, worlds, goal)
        self.carried = rows(self.carried, worlds, carried)
        self.weighed = rows(self.weighed, worlds, {key: weighed[key] for key in KEPT})
        self.observation = rows(self.observation, worlds, {"policy": observation})
        self.last[worlds] = self.acceleration[worlds] = 0

    def step(self, numbers):
        """One tick of every copy on the policy's `numbers`: what both networks read next, each copy's score by part,
        its verdict and reason, whether the limiter cut it, and the jobs that ended."""
        cut, self.carried, self.last, acceleration = act(self, numbers)
        self.clock.mark("physics")
        self.reading = self.jobs.read()
        verdict, reason, observation, carried, weighed = before(self.reading, self.goal, self.carried)
        parts = score(self.settings["score"], verdict, cut, weighed, self.weighed, self.reading["held"], acceleration,
                      self.acceleration, self.jobs.rests(rested(self.reading, self.goal, self.carried, weighed)))
        self.carried, self.acceleration = carried, acceleration
        self.weighed, self.observation = {key: weighed[key] for key in KEPT}, {"policy": observation}
        ended = self.jobs.ended(verdict, reason)
        self.levels.record(ended["levels"], ended["steps"], ended["verdicts"] == 1)
        self.clock.mark("reading")
        if len(ended["copies"]):
            self.take(ended["copies"])
        self.clock.mark("cells")
        return {"observations": self.observations(), "score": parts, "verdict": verdict, "reason": reason, "cut": cut,
                "ended": ended}

    def observations(self):
        """What the policy reads, its heights cast for every copy at once after the tick's takes (D380), and beside
        it what the judging network reads (D350)."""
        self.reading["heights"] = torch.tensor(self.read.heights(), dtype=self.reading["distances"].dtype)
        tail = rays(self.reading["distances"], self.reading["heights"])
        self.observation = {"policy": torch.cat([self.observation["policy"][:, : -tail.shape[1]], tail], -1)}
        observations = {"policy": self.observation["policy"], "critic": self.critic()}
        self.clock.mark("reading")
        return observations
