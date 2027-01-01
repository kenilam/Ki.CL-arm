from collections import deque

import numpy as np


class Bar:
    """How well the steps a ladder counts are done (D376, D441): each step's last `window` jobs, which must pass `bar`
    step by step, so an easy step can't make up for a hard one."""

    def __init__(self, settings):
        self.settings, self.windows = settings, {}

    def start(self, steps):
        """Counts these steps from nothing."""
        self.windows = {int(step): deque(maxlen=self.settings["window"]) for step in steps}

    def count(self, steps, done):
        for step, one in zip(steps, done):
            if step in self.windows:
                self.windows[step].append(bool(one))

    def passed(self):
        return all(len(jobs) == jobs.maxlen and np.mean(jobs) >= self.settings["bar"] for jobs in self.windows.values())

    def state(self):
        return {step: list(jobs) for step, jobs in self.windows.items()}

    def load(self, state):
        self.start(state)
        for step, jobs in state.items():
            self.windows[step].extend(jobs)
