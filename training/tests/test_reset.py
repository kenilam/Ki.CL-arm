import pytest

from policy.scene import Scene
from tests import notes, reference, replay

WORLDS = 8
RESET = {"at": 600, "worlds": [1, 2, 5, 6]}
GRIPS = {one["payload"]: one["commands"] for one in reference.SMALL["grip"]}
STREAMS = [GRIPS[world % 2 == 0] for world in range(WORLDS)]


def run(reset=None):
    scene = Scene(reference.XML["small"], WORLDS, "cpu")
    scene.start(reference.SMALL["qpos"], reference.XML["small"])
    return replay.run(scene, STREAMS, list(range(WORLDS)), reset=reset)


@pytest.fixture(scope="module")
def unreset():
    return run()


def test_reset_worlds_play_again_as_new_while_the_rest_go_on(unreset):
    gaps = [notes.gap(one, other) for one, other in zip(unreset, run(RESET))]
    assert max(gaps) < 1e-9, f"largest gap from the run without a reset, by world: {gaps}"


def test_without_the_solvers_reset_the_reset_worlds_end_elsewhere(unreset):
    gaps = [notes.gap(one, other) for one, other in zip(unreset, run({**RESET, "solver": False}))]
    assert all(gaps[world] > 0.01 for world in RESET["worlds"]), f"gaps by world: {gaps}"
    assert all(gaps[world] < 1e-9 for world in range(WORLDS) if world not in RESET["worlds"]), f"gaps by world: {gaps}"
