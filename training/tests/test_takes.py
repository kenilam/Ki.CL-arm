import torch

from policy.observation import rays
from tests.environment import built


def test_after_a_tick_with_a_take_every_copys_rays_are_those_a_full_read_gives():
    copies = built([0, 2])
    out = copies.step(torch.tensor([[0, 0, 0, 0, 0, 2.0], [0, 0, 0, 0, 0, 0]]))
    assert out["ended"]["copies"].tolist() == [0]
    full = copies.jobs.read(heights=True)
    tail = rays(full["distances"], full["heights"])
    assert full["heights"].abs().sum(-1).gt(0).all()
    torch.testing.assert_close(copies.reading["heights"], full["heights"])
    torch.testing.assert_close(out["observations"]["policy"][:, -tail.shape[1] :], tail)
