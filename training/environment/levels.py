from collections import deque

import numpy as np

OBSTACLES = ["block", "post", "wall", "cone"]
LEVELS = 5


def level(difficulty):
    """The first level whose limits a cell fits, from its measures (D309, D348): 1 still, 2 with obstacles in reach,
    3 with other arms' cases coming by, 4 with walkers coming by, and 5 where the rules arm stopped or didn't finish."""
    rules, within = difficulty["rules"], difficulty["within"]
    if rules["stopped"] or rules["took"] is None:
        return 5
    if difficulty["walkers"]["passing"]:
        return 4
    if within["others"]:
        return 3
    if any(within[kind] for kind in OBSTACLES):
        return 2
    return 1


class Levels:
    """Where new jobs come from and when training steps (D348, D349). A new job is drawn from the newest level open
    with the chance `newest`, and otherwise from one of the levels before it, each alike, then a cell of that level
    evenly. Once the newest level's last `window` jobs pass the bar, the ranges take their turn; the next pass opens
    the next level. Each step starts the window again, and a level with no cells is passed over."""

    def __init__(self, levels, settings, generator):
        levels = np.asarray(levels)
        self.cells = [np.flatnonzero(levels == one) for one in range(1, LEVELS + 1)]
        self.open = [next(at for at, cells in enumerate(self.cells) if len(cells))]
        self.settings, self.generator = settings, generator
        self.turn, self.turned = 0, False
        self.window = deque(maxlen=settings["window"])

    def draw(self, count):
        """`count` new jobs' cells, with the level each came from, counted from 1."""
        earlier, newest = self.open[:-1], self.open[-1]
        fresh = self.generator.random(count) < self.settings["newest"]
        picked = self.generator.choice(earlier, count) if earlier else np.full(count, newest)
        levels = np.where(fresh, newest, picked)
        cells = np.array([self.generator.choice(self.cells[at]) for at in levels], int)
        return cells, levels + 1

    def record(self, levels, done):
        """Counts the jobs that ended, by the level each came from and whether it was done."""
        self.window.extend(np.asarray(done)[np.asarray(levels) == self.open[-1] + 1].tolist())
        if len(self.window) == self.window.maxlen and np.mean(self.window) >= self.settings["bar"]:
            self.step()

    def state(self):
        """What a checkpoint keeps of the levels (D353)."""
        return {"open": self.open, "turn": self.turn, "turned": self.turned, "window": list(self.window)}

    def load(self, state):
        self.open, self.turn, self.turned = state["open"], state["turn"], state["turned"]
        self.window.clear()
        self.window.extend(state["window"])

    def step(self):
        later = [at for at in range(self.open[-1] + 1, LEVELS) if len(self.cells[at])]
        if not self.turned:
            self.turn, self.turned = self.turn + 1, True
        elif later:
            self.open, self.turned = [*self.open, later[0]], False
        self.window.clear()
