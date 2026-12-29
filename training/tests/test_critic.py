import pytest
import torch

from environment.copies import Copies
from environment.settings import SETTINGS
from policy.observation import OBSERVATION
from policy.set import Set
from tests import cells
from tests.environment import blocks, built


def arm(at, pad):
    return (torch.tensor([at["x"], at["y"], at["z"]]) - pad) / OBSERVATION["place"]


def test_the_judging_network_reads_the_copys_own_cases_nearest_first_with_the_goals_case_and_its_mass():
    copies = built([0, 2])
    cases = blocks(copies)["cases"]
    for copy, cell in enumerate(cells.CELLS[at] for at in (0, 2)):
        held = min(len(cases[copy]), len(cell["world"]["cases"]))
        assert cases[copy, :, 0].tolist() == [1.0] * held + [0.0] * (len(cases[copy]) - held)
        offsets = cases[copy, :held, 1:4]
        assert (offsets.norm(dim=-1).diff() >= 0).all()
        reading = copies.reading
        goal = (reading["placed_at"][copy] - reading["pad_at"][copy]) / OBSERVATION["place"]
        slot = (offsets - goal).norm(dim=-1).argmin()
        assert (offsets[slot] - goal).norm() < 1e-5
        mass = next(one["mass"] for one in cell["world"]["cases"] if one["id"] == cell["goal"]["case"])
        assert cases[copy, slot, 9].item() * SETTINGS["critic"]["scales"]["mass"] == pytest.approx(mass)


def test_the_judging_network_reads_the_others_cases_passing_by_as_their_records_stand_them():
    copies = built([2])
    passing, pad = blocks(copies)["passing"][0], copies.reading["pad_at"][0]
    others = cells.CELLS[2]["moving"][0]["others"]
    assert passing[:, 0].tolist() == [1.0] * len(others) + [0.0] * (len(passing) - len(others))
    torch.testing.assert_close(passing[0, 1:4], arm(others[0]["at"], pad))
    torch.testing.assert_close(passing[0, 6:9], torch.tensor(others[0]["size"]) / OBSERVATION["size"])


@pytest.mark.parametrize("ticks", [0, 40])
def test_the_judging_network_reads_each_walker_where_its_records_put_it_ahead_or_last_had_it(ticks):
    copies = built([0])
    for _ in range(ticks):
        copies.step(torch.zeros(1, 6))
    walkers, pad = blocks(copies)["walkers"][0], copies.reading["pad_at"][0]
    moving, now = cells.CELLS[0]["moving"], int(copies.moving.last[0])
    present = moving[now]["walkers"]
    assert walkers[:, 0].tolist() == [1.0] * len(present) + [0.0] * (len(walkers) - len(present))
    for at, ahead in ((8, 16), (11, 31)):
        expected = []
        for walker in present:
            later = [one for record in moving[now : now + ahead + 1] for one in record["walkers"] if one["id"] == walker["id"]]
            expected.append(arm({**later[-1]["at"], "y": later[-1]["height"] / 2}, pad))
        got = sorted(walkers[: len(present), at : at + 3].tolist())
        torch.testing.assert_close(torch.tensor(got), torch.tensor(sorted(one.tolist() for one in expected)))


def test_the_judging_network_reads_a_set_with_no_walkers_as_empty_slots():
    given = [{**cell, "moving": [{**record, "walkers": []} for record in cell["moving"]]} for cell in cells.CELLS]
    copies = Copies(Set(cells.SOURCE, {**cells.WHOLE["names"], "walkers": []}, given), 2, "cpu", SETTINGS, 0)
    copies.step(torch.zeros(2, 6))
    assert not blocks(copies)["walkers"].any()
