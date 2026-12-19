import numpy as np
import pytest

from environment.ranges import draw
from environment.settings import SETTINGS


def drawn(turn, count=20000):
    return draw(turn, count, 4, 5, SETTINGS, np.random.default_rng(0))


@pytest.mark.parametrize("turn, wide, chance", [(0, 0, 0), (3, 0.3, 0.3), (5, 0.5, 0.5), (8, 0.5, 0.5)])
def test_each_turn_widens_every_range_a_tenth_a_side_and_raises_the_delays_chance_up_to_their_caps(turn, wide, chance):
    values = drawn(turn)
    for key in ("masses", "friction", "kp", "kv"):
        assert values[key].min() >= 1 - wide and values[key].max() <= 1 + wide, key
        assert values[key].max() - values[key].min() == pytest.approx(2 * wide, abs=0.01), key
    assert values["delay"].mean() == pytest.approx(chance, abs=0.01)


def test_every_case_joint_and_gain_is_drawn_on_its_own():
    values = drawn(5, 4)
    assert values["masses"].shape == (4, 4) and values["kp"].shape == values["kv"].shape == (4, 5)
    assert len(np.unique(values["masses"])) == 16 and not np.allclose(values["kp"], values["kv"])
