from types import SimpleNamespace

import numpy as np
import pytest

from environment.level import level
from environment.ladder import Ladder

SETTINGS = {"first": 1, "newest": 0.5, "unseen": 0, "test": 10, "bar": 0.8, "row": 1}


def measured(took=4.0, stopped=False, walkers=0, others=0, cone=0, case=1.0):
    return {"rules": {"took": took, "stopped": stopped}, "walkers": {"passing": walkers}, "distances": {"case": case},
            "within": {"others": others, "block": 0, "post": 0, "wall": 0, "cone": cone}}


@pytest.mark.parametrize("measures, expected", [
    (measured(), 1), (measured(cone=2), 2), (measured(cone=2, others=1), 3), (measured(others=1, walkers=2), 4),
    (measured(walkers=2, stopped=True), 5), (measured(took=None), 5),
])
def test_a_cell_falls_in_the_first_level_whose_limits_it_fits(measures, expected):
    assert level(measures) == expected


def test_only_jobs_whose_goal_holds_a_case_are_drawn():
    cells = SimpleNamespace(jobs=[[0], [3, 2, 1], [4], [6, 5]], floors=["a"] * 7, difficulty=[
        measured(), measured(case=None), measured(case=None), measured(case=None), measured(cone=2), measured(),
        measured(),
    ])
    ladder = Ladder.of(cells, SETTINGS, np.random.default_rng(0))
    assert ladder.last == 2
    jobs, levels, _ = ladder.draw(np.zeros(1000, bool))
    assert set(zip(jobs.tolist(), levels.tolist())) == {(0, 1), (2, 2), (3, 1)}
