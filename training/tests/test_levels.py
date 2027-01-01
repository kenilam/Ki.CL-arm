from types import SimpleNamespace

import numpy as np
import pytest

from environment.level import level
from environment.levels import Levels

SETTINGS = {"bar": 0.8, "window": 10, "newest": 0.5, "first": 1, "setdowns": 0}


def measured(took=4.0, stopped=False, walkers=0, others=0, cone=0, case=1.0):
    return {"rules": {"took": took, "stopped": stopped}, "walkers": {"passing": walkers}, "distances": {"case": case},
            "within": {"others": others, "block": 0, "post": 0, "wall": 0, "cone": cone}}


@pytest.mark.parametrize("measures, expected", [
    (measured(), 1), (measured(cone=2), 2), (measured(cone=2, others=1), 3), (measured(others=1, walkers=2), 4),
    (measured(walkers=2, stopped=True), 5), (measured(took=None), 5),
])
def test_a_cell_falls_in_the_first_level_whose_limits_it_fits(measures, expected):
    assert level(measures) == expected


def test_only_jobs_whose_goal_holds_a_case_are_drawn_and_counted_in_the_levels_and_steps():
    cells = SimpleNamespace(jobs=[[0], [3, 2, 1], [4], [6, 5]], difficulty=[
        measured(), measured(case=None), measured(case=None), measured(case=None), measured(cone=2), measured(),
        measured(),
    ])
    levels = Levels.of(cells, SETTINGS, np.random.default_rng(0))
    assert [jobs.tolist() for jobs in levels.jobs] == [[0, 3], [2], [], [], []]
    assert levels.last.tolist() == [2, 1, 1, 1, 1]
    assert set(levels.draw(1000)[0].tolist()) == {0, 3}


def test_each_pass_of_the_bar_takes_a_turn_then_opens_the_next_level_with_cells_and_starts_the_window_again():
    levels = Levels([1, 2, 2, 4], [1] * 4, SETTINGS, np.random.default_rng(0))
    walk = [(levels.open[-1] + 1, levels.turn)]
    for _ in range(6):
        levels.record([walk[-1][0]] * 10, [1] * 10, [True] * 8 + [False] * 2)
        walk.append((levels.open[-1] + 1, levels.turn))
        assert levels.bar.state() == {1: []}
    assert walk == [(1, 0), (1, 1), (2, 1), (2, 2), (4, 2), (4, 3), (4, 3)]


def test_a_window_short_of_the_bar_waits_and_jobs_from_older_levels_dont_count():
    levels = Levels([1, 2], [1, 1], SETTINGS, np.random.default_rng(0))
    levels.record([1] * 10, [1] * 10, [False] * 3 + [True] * 7)
    levels.record([2] * 10, [1] * 10, [True] * 10)
    assert (levels.turn, len(levels.bar.windows[1])) == (0, 10)
    levels.record([1], [1], [True])
    assert (levels.turn, len(levels.bar.windows[1])) == (1, 0)


def test_half_the_new_jobs_come_from_the_newest_level_and_half_from_the_ones_before_each_alike():
    levels = Levels([1] * 5 + [2] * 50 + [3] * 500, [1] * 555, SETTINGS, np.random.default_rng(0))
    levels.open = [0, 1, 2]
    cells, drawn, _ = levels.draw(20000)
    shares = np.bincount(drawn, minlength=4)[1:] / len(drawn)
    assert shares == pytest.approx([0.25, 0.25, 0.5], abs=0.02)
    assert (np.array([1] * 5 + [2] * 50 + [3] * 500)[cells] == drawn).all()


def test_a_checkpoint_keeps_the_levels_open_the_turn_and_the_window():
    levels = Levels([1, 2, 3], [2, 1, 1], {"window": 3, "bar": 0.5, "newest": 0.5, "first": 1, "setdowns": 0}, np.random.default_rng(0))
    for step in (1, 2, 2, 2):
        levels.record([1, 1, 1], [step] * 3, [True, True, True])
    levels.record([2], [1], [False])
    other = Levels([1, 2, 3], [2, 1, 1], {"window": 3, "bar": 0.5, "newest": 0.5, "first": 1, "setdowns": 0}, np.random.default_rng(0))
    other.load(levels.state())
    expected = {"open": [0, 1], "step": 1, "turn": 1, "turned": False, "bar": {1: [False]}}
    assert other.state() == levels.state() == expected

