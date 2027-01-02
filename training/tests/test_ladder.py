import numpy as np
import pytest

from environment.ladder import Ladder

SETTINGS = {"first": 1, "newest": 0.5, "unseen": 0, "test": 10, "bar": 0.8, "row": 1}
PRACTICE = np.zeros(20000, bool)


def ladder(levels, steps, floors=None, **settings):
    return Ladder(levels, steps, floors or ["a"] * len(levels), {**SETTINGS, **settings}, np.random.default_rng(0))


def ends(one, count, done, step=None):
    one.record([True] * count, [step or one.step] * count, [True] * done + [False] * (count - done))


def test_practice_draws_evenly_over_the_jobs_whatever_their_level():
    jobs, levels, _ = ladder([1] * 10 + [3] * 60 + [5] * 30, [4] * 100, first=4).draw(PRACTICE)
    assert np.bincount(jobs, minlength=100) / len(jobs) == pytest.approx([0.01] * 100, abs=0.004)
    assert np.bincount(levels, minlength=6)[1:] / len(jobs) == pytest.approx([0.1, 0, 0.6, 0, 0.3], abs=0.02)


def test_a_job_without_the_first_step_isnt_drawn_unless_none_has_it():
    assert set(ladder([1, 1, 2], [3, 4, 5], first=4).draw(PRACTICE)[0]) == {1, 2}
    assert set(ladder([1, 1, 2], [2, 3, 3], first=4).draw(PRACTICE)[0]) == {1, 2}


def test_it_opens_with_every_step_up_to_its_first_alike_then_half_at_the_newest_and_half_over_those_passed():
    one = ladder([1] * 50, [5] * 50, first=3)
    steps = one.draw(PRACTICE)[2]
    assert np.bincount(steps, minlength=4)[1:] / len(steps) == pytest.approx([1 / 3] * 3, abs=0.02)
    one.step = 4
    steps = one.draw(PRACTICE)[2]
    assert np.bincount(steps, minlength=5)[1:] / len(steps) == pytest.approx([1 / 6] * 3 + [0.5], abs=0.02)


def test_tests_start_at_the_newest_step_on_floors_never_practised_and_leave_level_5_out():
    floors = [f"floor-{at // 10}" for at in range(200)]
    one = ladder([3, 5] * 100, [4] * 200, floors, first=4, unseen=0.1)
    jobs, levels, steps = one.draw(~PRACTICE)
    practised = one.draw(PRACTICE)[0]
    held, used = ({floors[at] for at in drawn} for drawn in (jobs, practised))
    assert len(held) == 2 and len(used) == 18 and not held & used
    assert set(levels) == {3} and set(steps) == {4}
    again = Ladder([3, 5] * 100, [4] * 200, floors, one.settings, np.random.default_rng(9))
    assert again.tested.tolist() == one.tested.tolist()


def test_a_set_of_too_few_floors_to_hold_one_back_is_tested_on_what_it_practises():
    one = ladder([1, 2], [1, 1], unseen=0.1)
    assert one.tested.tolist() == one.practised.tolist() == [0, 1]


def test_only_tests_at_the_newest_step_count():
    one = ladder([1], [3])
    one.step = 2
    one.record([False] * 10, [2] * 10, [True] * 10)
    ends(one, 10, 10, step=1)
    assert one.state() == {"step": 2, "turn": 0, "bar": {"jobs": [], "row": 0}}


def test_it_steps_back_once_enough_tests_pass_in_a_row_and_then_turns_the_ranges_at_its_last_step():
    one, walk = ladder([1, 2], [3, 2], row=2), []
    for done in (8, 7, 8, 8, 10, 10, 10, 10):
        ends(one, 10, done)
        walk.append((one.step, one.turn, one.bar.row))
    assert walk == [(1, 0, 1), (1, 0, 0), (1, 0, 1), (2, 0, 0), (2, 0, 1), (3, 0, 0), (3, 0, 1), (3, 1, 0)]


def test_a_checkpoint_keeps_the_step_the_turn_and_the_tests():
    one, other = ladder([1], [3], row=2), ladder([1], [3], row=2)
    ends(one, 13, 13)
    other.load(one.state())
    assert other.state() == one.state() == {"step": 1, "turn": 0, "bar": {"jobs": [True] * 3, "row": 1}}
