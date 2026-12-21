import torch

from environment.copies import Copies
from environment.settings import SETTINGS
from policy.set import Set
from tests import cells
from tests.environment import SET, give

FLAG = 19


def slowed(share):
    """Four copies whose jobs start slow at `share`."""
    copies = Copies(SET, 4, "cpu", {**SETTINGS, "slow": share}, 0)
    give(copies, range(4), [0, 0, 2, 2])
    return copies


def test_a_job_drawn_slow_starts_its_cap_where_its_pad_stands_and_the_policy_reads_it_on():
    copies = slowed(1.0)
    assert copies.carried["slow"].all()
    torch.testing.assert_close(copies.carried["slow_at"], copies.reading["pad_at"])
    assert copies.observation["policy"][:, FLAG].eq(1).all()


def test_at_a_share_of_0_no_job_starts_slow():
    copies = slowed(0.0)
    assert not copies.carried["slow"].any()
    assert copies.observation["policy"][:, FLAG].eq(0).all()


def test_a_cell_after_the_pick_starts_its_judge_with_where_the_pad_took_the_case():
    picked = {**cells.CELLS[0], "picked": {"x": 0.5, "y": 0.25, "z": -1.0}}
    copies = Copies(Set(cells.SOURCE, cells.WHOLE["names"], [picked, cells.CELLS[1]]), 2, "cpu", SETTINGS, 0)
    give(copies, range(2), [0, 1])
    assert copies.carried["picked"].tolist() == [True, False]
    torch.testing.assert_close(copies.carried["picked_at"][0], torch.tensor([0.5, 0.25, -1.0]))
