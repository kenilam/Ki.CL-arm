import numpy as np
import pytest

from tests import cells, readings, turns

# By how each thing moves (D338): a body placed by hand within what float32 gathers over a cell and short of one missed step of a walker, a case the physics moves as the grip check has it.
BARS = {"placed": (1e-3, 0.05), "moved": (0.01, 2.0), "ray": 1e-3, "joint": 1e-3}
KINDS = {"cases": "moved", "obstacles": "placed", "spares": "placed", "walkers": "placed"}
COPIES = range(len(cells.CELLS))


@pytest.fixture(scope="module")
def played():
    return cells.run()


@pytest.mark.parametrize("moment", cells.MOMENTS)
@pytest.mark.parametrize("copy", COPIES)
def test_every_body_of_a_copy_stands_where_our_engine_has_it(played, copy, moment):
    ours, theirs = cells.OURS[copy][moment], played[moment][copy]
    wrong = []
    for kind, bar in KINDS.items():
        for one in ours[kind]:
            apart = turns.apart(cells.ours(one), theirs["bodies"][one["id"]])
            if apart[0] >= BARS[bar][0] or apart[1] >= BARS[bar][1]:
                wrong.append((kind, one["id"], apart))
    assert not wrong, f"{len(wrong)} bodies off, first {wrong[:5]} (m, deg)"
    joints = np.abs(np.subtract(ours["reading"]["joints"], theirs["joints"]))
    assert joints.max() < BARS["joint"], f"joints off by {joints.tolist()} rad"


@pytest.mark.parametrize("moment", cells.MOMENTS)
@pytest.mark.parametrize("copy", COPIES)
def test_a_copys_rays_meet_what_ours_meet(played, copy, moment):
    ours, theirs = cells.OURS[copy][moment], played[moment][copy]
    reading = ours["reading"]
    heights = [
        ray
        for ray, (hit, height, other) in enumerate(zip(ours["hits"], reading["heights"], theirs["heights"]))
        if (hit is None) != (other is None) or (hit and (hit != other[0] or abs(height - other[1]) >= BARS["ray"]))
    ]
    assert not heights, f"{len(heights)} of {len(ours['hits'])} height rays differ, first {heights[:10]}"
    for sensor, (one, other) in enumerate(zip(reading["sensors"], theirs["sensors"])):
        off = np.abs(np.subtract(one["distances"], other["distances"]))
        assert off.max() < BARS["ray"] and set(one["seen"]) == other["seen"], f"sensor {sensor}: off by {off.max()} m, saw {other['seen']}"


@pytest.mark.parametrize("moment", cells.MOMENTS)
def test_a_copy_given_a_cell_partway_through_a_run_is_the_same_whatever_it_held_before(played, moment):
    one, other = played[moment][cells.AGAIN["given"]], played[cells.LATER[moment]][cells.AGAIN["copy"]]
    assert one["joints"] == other["joints"]
    assert one["bodies"] == other["bodies"]
    assert one["heights"] == other["heights"]
    for first, second in zip(one["sensors"], other["sensors"]):
        assert np.array_equal(first["distances"], second["distances"]) and first["seen"] == second["seen"]


@pytest.mark.parametrize("moment", cells.MOMENTS)
@pytest.mark.parametrize("copy", COPIES)
def test_a_copy_reads_its_world_as_our_controller_does(played, copy, moment):
    ours, theirs = cells.OURS[copy][moment], played[moment][copy]
    off = readings.wrong(ours["reading"], theirs["reading"], theirs["held"], theirs["seen"], cells.CELLS[copy]["goal"]["case"])
    assert not off, f"read off ours in {off}"
