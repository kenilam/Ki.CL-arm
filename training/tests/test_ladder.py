import numpy as np
import pytest

from environment.levels import Levels

SETTINGS = {"bar": 0.8, "window": 10, "newest": 0.5}


def test_a_level_steps_back_one_step_a_pass_through_its_longest_job_then_turns_then_opens_the_next():
    levels = Levels([1, 1, 2], [3, 2, 1], SETTINGS, np.random.default_rng(0))
    walk = [(levels.open[-1] + 1, levels.step, levels.turn)]
    for _ in range(5):
        levels.record([walk[-1][0]] * 10, [walk[-1][1]] * 10, [True] * 10)
        walk.append((levels.open[-1] + 1, levels.step, levels.turn))
    assert walk == [(1, 1, 0), (1, 2, 0), (1, 3, 0), (1, 3, 1), (2, 1, 1), (2, 1, 2)]


def test_only_the_newest_levels_jobs_at_its_newest_step_count_toward_the_bar():
    levels = Levels([1, 1], [3, 3], SETTINGS, np.random.default_rng(0))
    levels.step = 2
    levels.record([1] * 10, [1] * 10, [True] * 10)
    levels.record([1] * 4, [2] * 4, [True] * 4)
    assert (levels.step, len(levels.window)) == (2, 4)


def test_the_newest_level_starts_half_its_jobs_at_its_newest_step_the_rest_evenly_over_the_steps_passed():
    levels = Levels([1] * 50 + [2] * 50, [2] * 50 + [4] * 50, SETTINGS, np.random.default_rng(0))
    levels.open, levels.step = [0, 1], 3
    _, drawn, steps = levels.draw(40000)
    newest = np.bincount(steps[drawn == 2], minlength=4)[1:] / (drawn == 2).sum()
    assert newest == pytest.approx([0.25, 0.25, 0.5], abs=0.02)
    assert (steps[drawn == 1] == 2).all()
