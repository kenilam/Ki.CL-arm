import pytest
import torch

from environment.score import MOST, rested, score
from environment.settings import SETTINGS


def weighed(now, measured=True, gripped=False, picked=False, spot=0.0):
    return {"now": torch.tensor([now]), "measured": torch.tensor([measured]), "gripped": torch.tensor([gripped]),
            "picked": torch.tensor([picked]), "spot": torch.tensor([spot])}


def scored(before, after, verdict=0, cut=False, acceleration=None, held=False, rests=False):
    still = torch.zeros(1, len(MOST))
    parts = score(SETTINGS["score"], torch.tensor([verdict]), torch.tensor([cut]), after, before, torch.tensor([held]),
                  still if acceleration is None else acceleration, still, torch.tensor([rests]))
    return {key: value.item() for key, value in parts.items()}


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
    assert [parts[key] for key in ("time", "cut", "done", "failed", "jerk", "placing")] == pytest.approx(
        [-0.01, -0.01, 0, 0, 0, 0])


def test_placing_pays_its_weight_at_the_spot_and_evenly_less_to_nothing_at_its_reach():
    most, reach = SETTINGS["score"]["placing"], SETTINGS["score"]["reach"]
    for spot, paid in ((0, most), (reach / 4, most * 0.75), (reach, 0), (reach * 3, 0)):
        assert scored(weighed(0), weighed(0, spot=spot), rests=True)["placing"] == pytest.approx(paid, abs=1e-5)
    assert scored(weighed(0), weighed(0, spot=0))["placing"] == 0


def test_jerk_is_the_change_of_the_acceleration_over_its_cap_squared_and_summed_over_the_joints():
    acceleration = torch.zeros(1, len(MOST))
    acceleration[0, 0], acceleration[0, 1] = 1, -2
    assert scored(weighed(0), weighed(0), acceleration=acceleration)["jerk"] == pytest.approx(-0.005 * 5)


def test_a_case_rests_once_picked_let_go_with_the_valve_shut_and_still_over_a_tick():
    flags = {"picked": True, "holding": False, "open": False, "placed": True, "spot": True, "last_goal": True}

    def rests(distance=0.0, **changed):
        given = {key: torch.tensor([value]) for key, value in {**flags, **changed}.items()}
        resting = {"distance": torch.tensor([distance]), "turn": torch.tensor([0.0])}
        return rested(given, given, given, {"picked": given["picked"], "resting": resting}).item()

    assert rests()
    assert not rests(distance=0.002)
    for key, value in flags.items():
        assert not rests(**{key: not value}), key
