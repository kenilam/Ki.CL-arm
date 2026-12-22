import pytest
import torch

from environment.score import MOST, score
from environment.settings import SETTINGS


def weighed(now, measured=True, gripped=False, picked=False):
    return {"now": torch.tensor([now]), "measured": torch.tensor([measured]), "gripped": torch.tensor([gripped]),
            "picked": torch.tensor([picked])}


def scored(before, after, verdict=0, cut=False, acceleration=None, held=False):
    still = torch.zeros(1, len(MOST))
    return {key: value.item() for key, value in score(SETTINGS["score"], torch.tensor([verdict]), torch.tensor([cut]),
                                                      after, before, torch.tensor([held]),
                                                      still if acceleration is None else acceleration, still).items()}


def test_progress_earns_its_weight_a_metre_nearer_and_loses_as_much_moving_away():
    assert scored(weighed(1.0), weighed(0.8))["progress"] == pytest.approx(2.0)
    assert scored(weighed(0.8), weighed(1.0))["progress"] == pytest.approx(-2.0)


def test_progress_earns_nothing_on_the_tick_of_the_grip_or_with_a_distance_not_measured():
    assert scored(weighed(1.0), weighed(0.2, gripped=True))["progress"] == 0
    assert scored(weighed(1.0, measured=False), weighed(0.8))["progress"] == 0
    assert scored(weighed(1.0), weighed(0.8, measured=False))["progress"] == 0


def test_progress_after_the_pick_counts_only_while_the_case_is_held():
    assert scored(weighed(1.0), weighed(0.8, picked=True), held=True)["progress"] == pytest.approx(2.0)
    assert scored(weighed(1.0), weighed(0.8, picked=True))["progress"] == 0


def test_a_job_ends_with_its_bonus_or_its_penalty_and_every_tick_costs_its_time():
    assert scored(weighed(0), weighed(0), verdict=1)["done"] == 10
    assert scored(weighed(0), weighed(0), verdict=2)["failed"] == -10
    parts = scored(weighed(0), weighed(0), cut=True)
    assert [parts[key] for key in ("time", "cut", "done", "failed", "jerk")] == pytest.approx([-0.01, -0.01, 0, 0, 0])


def test_jerk_is_the_change_of_the_acceleration_over_its_cap_squared_and_summed_over_the_joints():
    acceleration = torch.zeros(1, len(MOST))
    acceleration[0, 0], acceleration[0, 1] = 1, -2
    assert scored(weighed(0), weighed(0), acceleration=acceleration)["jerk"] == pytest.approx(-0.005 * 5)
