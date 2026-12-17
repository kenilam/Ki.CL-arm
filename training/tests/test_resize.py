import numpy as np
import pytest

from tests import pool, rays, reference, solver, turns

CASES = [f"case-{i}" for i in range(16)]
FIELDS = ["geom_size", "geom_pos", "geom_aabb", "geom_rbound", "body_mass", "body_inertia", "body_invweight0", "body_gravcomp"]


@pytest.fixture(scope="module")
def notified():
    return pool.batched(notify=True)


@pytest.fixture(scope="module")
def unnotified():
    return pool.batched(notify=False)


@pytest.fixture(scope="module", params=list(pool.CELLS))
def alone(request):
    scene, hold = pool.start(pool.SOURCES[request.param], 1)
    return request.param, pool.settle(scene, hold, pool.SETTLE if pool.CELLS[request.param] else pool.BEFORE + pool.SETTLE)


def gaps(scene, world, alone):
    cases = [turns.apart(scene.pose(scene.body(name, world)), alone.pose(alone.body(name, 0))) for name in CASES]
    joints = float(np.max(np.abs(scene.arm()[world] - alone.arm()[0])))
    return {"m": max(one[0] for one in cases), "deg": max(one[1] for one in cases), "rad": joints}


def test_the_solver_holds_the_cell_as_the_file_has_it(notified, alone):
    name, scene = alone
    world = list(pool.CELLS).index(name)
    for field in FIELDS:
        theirs = solver.row(getattr(notified.solver.mjw_model, field).numpy(), world)
        np.testing.assert_allclose(theirs, solver.row(getattr(scene.solver.mjw_model, field).numpy(), 0), rtol=1e-4, atol=1e-6, err_msg=field)


def test_a_cell_written_mid_run_ends_as_its_file_loaded_alone(notified, alone):
    name, scene = alone
    world = list(pool.CELLS).index(name)
    found = gaps(notified, world, scene)
    assert found["m"] < 1e-6 and found["deg"] < 1e-5 and found["rad"] < 1e-9, found
    hits = zip(rays.cast(notified, reference.XML["small"], world=world), rays.cast(scene, reference.XML["small"]))
    off = [ray for ray, (one, other) in enumerate(hits) if (one["shape"], one["body"]) != (other["shape"], other["body"])
           or (one["height"] is None) != (other["height"] is None)
           or (one["height"] is not None and abs(one["height"] - other["height"]) >= 1e-3)]
    assert not off, f"{len(off)} rays differ, first {off[:10]}"


@pytest.mark.parametrize("alone", [name for name, edits in pool.CELLS.items() if edits], indirect=True)
def test_without_telling_the_solver_the_written_cells_end_elsewhere(unnotified, alone):
    name, scene = alone
    assert gaps(unnotified, list(pool.CELLS).index(name), scene)["m"] > 5e-3
