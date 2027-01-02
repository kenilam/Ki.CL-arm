import numpy as np
import pytest
import torch

from environment.valve import valve
from policy.judge import REASONS, VERDICTS
from policy.observation import SECONDS
from policy.suction import EVENTS
from tests.environment import built, give

KEYS = ["joints", "speeds", "pad_at", "pad_quaternion", "placed_at", "distances", "heights", "seen", "holding"]


def test_a_copy_that_takes_its_cell_mid_run_reads_as_a_copy_given_it_at_the_start():
    copies = built([0, 2])
    observed = copies.observations()
    first = {key: copies.reading[key][0].clone() for key in KEYS}
    for _ in range(10):
        copies.step(torch.zeros(2, 6))
    give(copies, [1], [0])
    observations = copies.observations()
    for key in KEYS:
        torch.testing.assert_close(copies.reading[key][1], first[key], msg=key)
    for name, numbers in observations.items():
        torch.testing.assert_close(numbers[1], observed[name][0], msg=name)


def test_each_motor_is_set_ahead_of_its_ramped_target_by_its_kv_over_kp_of_the_ramps_speed():
    copies = built([0])
    start = copies.carried["target"].clone()
    copies.step(torch.tensor([[0.5, -0.5, 0.5, -0.5, 0.5, 0.0]]))
    end, lead = copies.carried["target"], torch.as_tensor(copies.jobs.lead, dtype=torch.float32)
    ctrl = torch.as_tensor(copies.scene.control.mujoco.ctrl.numpy()).reshape(1, -1)
    torch.testing.assert_close(ctrl, end + lead * (end - start) / SECONDS)
    assert (end != start).all() and lead.min() > 0


def test_a_delayed_copy_acts_on_the_numbers_of_the_tick_before():
    copies = built([0, 0])
    copies.jobs.values["delay"][1] = True
    copies.step(torch.tensor([[0.3, 0, 0, 0, 0, 0.8]] * 2))
    assert copies.carried["vacuum"].tolist() == pytest.approx([-0.2, -1.0])
    assert copies.carried["change"][0, 0] > 0 and not copies.carried["change"][1].any()
    copies.step(torch.tensor([[-0.3, 0, 0, 0, 0, 0.2]] * 2))
    assert copies.carried["vacuum"].tolist() == pytest.approx([-0.8, -0.2])


def test_a_missed_pick_fails_the_job_and_the_copy_takes_a_new_one_with_only_the_testers_counted():
    copies = built([0, 2])
    copies.practising = 1
    opened = torch.tensor([[0, 0, 0, 0, 0, 2.0]] * 2)
    out = copies.step(opened)
    assert out["verdict"].tolist() == [VERDICTS.index("failed")] * 2
    assert out["reason"].tolist() == [REASONS.index("missed")] * 2
    assert out["score"]["failed"].tolist() == [-10, -10]
    assert (out["ended"]["copies"].tolist(), out["ended"]["levels"].tolist()) == ([0, 1], [4, 4])
    assert out["ended"]["tests"].tolist() == [False, True]
    assert copies.carried["seconds"].tolist() == pytest.approx([SECONDS] * 2)


def test_a_copy_left_still_stalls_and_its_score_is_its_time_and_the_failure():
    copies, total, ticks = built([2]), {}, 0
    while True:
        out, ticks = copies.step(torch.zeros(1, 6)), ticks + 1
        for key, value in out["score"].items():
            total[key] = total.get(key, 0) + value.item()
        if out["verdict"].item():
            break
    assert out["reason"].item() == REASONS.index("stalled") and ticks == pytest.approx(5 / SECONDS, abs=2)
    assert [total[key] for key in ("time", "failed", "cut", "jerk", "placing")] == pytest.approx([-0.01 * ticks, -10, 0, 0, 0])
    assert abs(total["progress"]) < 0.01


def test_a_take_welds_the_goals_case_to_the_pad_and_a_release_lets_it_go():
    copies = built([0])
    goal, body = copies.jobs.goals[0], copies.stock.body[copies.jobs.goals[0]][0]
    valve(copies.scene, copies.stock, np.array([EVENTS.index("take")]), copies.jobs.goals, [None])
    assert copies.read.held() == [goal] and copies.scene.model.mujoco.gravcomp.numpy()[body] == 1
    valve(copies.scene, copies.stock, np.array([EVENTS.index("release")]), copies.jobs.goals, copies.read.held())
    assert copies.read.held() == [None] and copies.scene.model.mujoco.gravcomp.numpy()[body] == 0
