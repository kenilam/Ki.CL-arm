import json

import numpy as np
import pytest
import torch

from environment.copies import Copies
from environment.each import Each
from environment.settings import SETTINGS
from loop.networks import batch, policy_network
from rounds import starts
from rounds.arguments import SETTINGS as ROUNDS
from rounds.fit import CHANGE, HOLDING, fit, off, waits
from rounds.lessons import NUMBERS, read
from rounds.record import Record
from rounds.states import spin, state
from tests import cells
from tests.environment import SET

MARKS = [0.01, 0.05, 0.3]


def held(cell, distance):
    """A reference cell as if its arm held its goal's case `distance` from the spot; none of the three does."""
    case = cell["world"]["cases"][0]["id"]
    return {**cell, "arm": {**cell["arm"], "holding": case}, "goal": {**cell["goal"], "case": case},
            "difficulty": {**cell["difficulty"], "distances": {"case": 0, "spot": distance, "rest": None}}}


def rows(*ticks):
    """Lesson ticks from each one's holding, last change, change asked for and vacuum number."""
    made = torch.zeros(len(ticks), 1971 + NUMBERS)
    for row, (holding, change, asked, vacuum) in zip(made, ticks):
        row[HOLDING], row[CHANGE.start], row[-NUMBERS], row[-1] = holding, change, asked, vacuum
    return made


def test_a_start_is_named_by_the_held_cases_distance_from_its_spot_or_as_the_last_move():
    cell = {**cells.CELLS[0], "job": {"start": 0, "step": 5}}
    assert [starts.start(held(cell, one), MARKS) for one in (0.004, 0.05, 0.2, 0.4)] == ["place", "near", "far", None]
    last = {**cell, "job": {"start": 0, "step": 4}}
    assert [starts.start(held(last, one), MARKS) for one in (0.9, 0.2)] == ["last", "far"]
    assert starts.start({**held(cell, 0.2), "arm": {**cell["arm"], "holding": None}}, MARKS) is None


def test_cells_kept_are_read_back_and_picked_evenly_or_drawn_by_start(tmp_path):
    path, distances = tmp_path / "one.jsonl.gz", [0.001, 0.002, 0.003, 0.004, 0.02, 0.2]
    starts.keep(path, [held(cells.CELLS[0], one) for one in distances])
    far = [[one["difficulty"]["distances"]["spot"] for one in group] for group in (
        *starts.evenly([path], MARKS, 2).values(), starts.drawn([path], MARKS, 3, np.random.default_rng(0)))]
    assert far[:4] == [[0.001, 0.003], [0.02], [0.2], []]
    assert len(far[4]) == len(set(far[4])) == 5 and {0.02, 0.2} < set(far[4])


def test_each_copy_takes_the_cell_of_its_own_number():
    copies = Copies(SET, len(SET), "cpu", {**SETTINGS, "slow": 0}, 0, Each(SET))
    assert copies.jobs.aims == [cell["goal"]["case"] for cell in cells.CELLS]


def test_the_policy_reads_a_hold_and_its_last_change_where_the_fit_looks_for_them():
    copies = Copies(SET, len(SET), "cpu", {**SETTINGS, "slow": 0}, 0, Each(SET))
    out = copies.step(torch.full((len(SET), NUMBERS), 0.5))
    read, going = out["observations"]["policy"], ~torch.isin(torch.arange(len(SET)), torch.tensor(out["ended"]["copies"]))
    assert torch.equal(read[:, HOLDING] > 0, copies.reading["holding"])
    assert going.any() and torch.all(torch.sign(read[going][:, CHANGE]) == torch.sign(copies.carried["change"][going]))


def test_a_state_holds_the_case_where_it_was_moving_as_it_moved():
    cell = held(cells.CELLS[0], 0.2)
    before = {"placed_at": np.zeros(3), "placed_quaternion": np.array([0, 0, 0, 1.0])}
    half = 0.032 / 2
    now = {"joints": np.arange(5.0), "speeds": np.ones(5), "holding": True, "target": np.arange(5.0), "change": np.full(5, 0.032),
           "picked_at": np.ones(3), "placed_at": np.array([0.032, 0, 0]),
           "placed_quaternion": np.array([0, np.sin(half), 0, np.cos(half)])}
    made = state(cell, before, now, 3)
    case = made["world"]["cases"][0]
    assert case["velocity"] == {"x": 1, "y": 0, "z": 0} and case["spin"]["y"] == pytest.approx(1, abs=1e-3)
    assert made["arm"]["drive"]["velocity"]["yaw"] == pytest.approx(1) and made["arm"]["holding"] == case["id"]
    assert made["moving"] == cell["moving"][3:] and made["world"]["cases"][1:] == cell["world"]["cases"][1:]
    assert spin([0, 0, 0, 1], [0, 0, 0, -1]) == pytest.approx([0, 0, 0])


def test_only_ticks_that_hold_still_and_ask_for_nothing_wait():
    ticks = rows((1, 0, 0, 0), (1, 0.1, 0, 0), (1, 0, 0.5, 0), (1, 0, 0, -2), (0, 0, 0, 0))
    assert waits(ticks, ROUNDS["wait"]).tolist() == [True, False, False, False, False]


def test_a_valve_number_is_off_by_the_side_of_the_let_go_it_falls_on():
    asked = rows((1, 0, 0, -2), (1, 0, 0, 0))[:, -NUMBERS:]
    right, wrong = (off(torch.tensor([[0.0] * 5 + [one], [0.0] * 5 + [other]]), asked, ROUNDS["fit"]).item()
                    for one, other in ((-2.5, 0), (0, -2.5)))
    assert right < 0.01 < wrong


def test_the_same_seed_fits_the_same_copy_and_it_learns_when_to_let_go():
    ticks = rows((1, 0, 0.5, 0), (0, 0, 0, -2)).repeat(32, 1)
    settings = {**ROUNDS["fit"], "device": "cpu", "steps": 60, "batch": 64}
    one, other = (fit(ticks, 0, SETTINGS["loop"], settings) for _ in range(2))
    assert all(torch.equal(one[key], other[key]) for key in one)
    actor = policy_network(batch({"policy": ticks[:2, :-NUMBERS]}, "cpu"), SETTINGS["loop"])
    actor.load_state_dict(one)
    holds, lets = actor({"policy": ticks[:2, :-NUMBERS]})[:, -1].tolist()
    assert lets < ROUNDS["fit"]["valve"]["at"] < holds


def test_lessons_of_another_width_are_refused(tmp_path):
    for name, width in (("a", 4), ("b", 5)):
        np.arange(width * 2, dtype="<f4").tofile(tmp_path / f"{name}.f32")
        (tmp_path / f"{name}.json").write_text(json.dumps({"width": width}))
    assert read([tmp_path / "a.f32"]).shape == (2, 4)
    with pytest.raises(ValueError, match="4, 5"):
        read([tmp_path / "a.f32", tmp_path / "b.f32"])


def test_rounds_go_on_only_as_they_were_started_and_the_best_copy_set_most_cases_down(tmp_path):
    given = {"set": "one", "commit": "a"}
    record = Record(tmp_path / "r", given)
    record.add([{"seed": 0, "done": {"place": 3, "far": 0}}, {"seed": 1, "done": {"place": 2, "far": 2}}])
    again = Record(tmp_path / "r", given)
    assert again.best(again.copies)["seed"] == 1
    with pytest.raises(SystemExit, match="commit"):
        Record(tmp_path / "r", {**given, "commit": "b"})
