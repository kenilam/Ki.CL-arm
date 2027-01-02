import numpy as np


class Each:
    """The ladder's place in copies that each play one cell, the copy's own by number, for a policy to be tried on
    cells it's given rather than drawn. A copy whose job ended plays on from any of them."""

    turn = 0

    def __init__(self, cells):
        self.at = {cell: (job, step) for job, ats in enumerate(cells.jobs) for step, cell in enumerate(ats, 1)}

    def draw(self, tests):
        jobs, steps = zip(*(self.at[at] for at in range(len(tests))))
        return np.array(jobs), np.ones(len(tests), int), np.array(steps)

    def record(self, tests, steps, done):
        pass
