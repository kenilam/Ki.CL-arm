import numpy as np
import pytest

from environment.levels import Levels

SETTINGS = {"bar": 0.8, "window": 10, "newest": 0.5, "first": 1, "setdowns": 0}


def test_a_level_steps_back_one_step_a_pass_through_its_longest_job_then_turns_then_opens_the_next():
    levels = Levels([1, 1, 2], [3, 2, 1], SETTINGS, np.random.default_rng(0))
    walk = [(levels.open[-1] + 1, levels.step, levels.turn)]
    for _ in range(5):
        levels.record([walk[-1][0]] * 10, [walk[-1][1]] * 10, [True] * 10)
        walk.append((levels.open[-1] + 1, levels.step, levels.turn))
    assert walk == [(1, 1, 0), (1, 2, 0), (1, 3, 0), (1, 3, 1), (2, 1, 1), (2, 1, 2)]


def test_only_the_newest_levels_jobs_at_its_newest_step_count_toward_the_bar():
    levels = Levels([1, 1], [3, 3], SETTINGS, np.random.default_rng(0))
    for _ in range(2):
        levels.record([1] * 10, [1] * 10, [True] * 10)
    levels.record([1] * 4, [2] * 4, [True] * 4)
    assert (levels.step, levels.bar.state()) == (2, {2: [True] * 4})


def test_the_newest_level_starts_half_its_jobs_at_its_newest_step_the_rest_evenly_over_the_steps_passed():
    levels = Levels([1] * 50 + [2] * 50, [2] * 50 + [4] * 50, SETTINGS, np.random.default_rng(0))
    levels.open, levels.step = [0, 1], 3
    _, drawn, steps = levels.draw(40000)
    newest = np.bincount(steps[drawn == 2], minlength=4)[1:] / (drawn == 2).sum()
    assert newest == pytest.approx([0.25, 0.25, 0.5], abs=0.02)
    assert (steps[drawn == 1] == 2).all()


def test_the_ladder_opens_at_its_first_step_with_every_step_up_to_it_drawn_alike_and_each_passing_the_bar():
    levels = Levels([1] * 50, [5] * 50, {**SETTINGS, "first": 3}, np.random.default_rng(0))
    _, _, steps = levels.draw(6000)
    assert np.bincount(steps, minlength=4)[1:] / 6000 == pytest.approx([1 / 3] * 3, abs=0.02)
    levels.record([1] * 30, [1, 2, 3] * 10, [True, True, False] * 10)
    levels.record([1] * 7, [3] * 7, [True] * 7)
    assert levels.step == 3
    levels.record([1], [3], [True])
    assert (levels.step, levels.bar.state()) == (4, {4: []})
    _, _, steps = levels.draw(6000)
    assert np.bincount(steps, minlength=5)[1:] / 6000 == pytest.approx([1 / 6] * 3 + [0.5], abs=0.02)
    levels.record([1] * 10, [3] * 10, [True] * 10)
    assert (levels.step, levels.bar.state()) == (4, {4: []})


def test_a_share_of_the_jobs_stay_set_downs_from_every_level_with_jobs_wherever_the_ladder_is():
    levels = Levels([1] * 10 + [3] * 10 + [4] * 10, [5] * 30, {**SETTINGS, "first": 3, "setdowns": 0.25},
                    np.random.default_rng(0))
    levels.step = 5
    jobs, drawn, steps = levels.draw(12000)
    later = drawn > 1
    assert set(drawn[later]) == {3, 4} and set(steps[later]) == {1, 2, 3}
    assert np.mean(drawn == 3) == pytest.approx(0.25 / 3, abs=0.01) and np.mean(steps == 5) > 0.35
    assert np.all((jobs // 10)[later] == drawn[later] - 2)
