import xml.etree.ElementTree as tree

import newton
import numpy as np
import pytest

from policy.scene import ARM, Scene
from tests import notes, reference, replay, solver

LINKS = ["base", "turret", "upper", "fore", "hand", "gripper"]
CASES = [f"case-{i}" for i in range(10)]
FACTORS = [
    {"links": 1, "cases": 1, "friction": 1, "gains": 1},
    {"links": 1.2, "cases": 1, "friction": 1, "gains": 1},
    {"links": 1, "cases": 1.5, "friction": 1, "gains": 1},
    {"links": 1, "cases": 1, "friction": 0.5, "gains": 1},
    {"links": 1, "cases": 1, "friction": 1, "gains": 0.7},
    {"links": 0.9, "cases": 0.8, "friction": 1.4, "gains": 1.25},
]
STREAM = next(one["commands"] for one in reference.SMALL["grip"] if one["payload"])
FIELDS = ["body_mass", "body_inertia", "geom_friction", "actuator_gainprm", "actuator_biasprm"]
CHANGED = newton.ModelFlags.BODY_INERTIAL_PROPERTIES | newton.ModelFlags.SHAPE_PROPERTIES | newton.ModelFlags.ACTUATOR_PROPERTIES


def randomise(scene):
    model, nu = scene.model, len(ARM)
    mass, inertia = model.body_mass.numpy(), model.body_inertia.numpy()
    mu, shape_world = model.shape_material_mu.numpy(), model.shape_world.numpy()
    gain, bias = model.mujoco.actuator_gainprm.numpy(), model.mujoco.actuator_biasprm.numpy()
    for world, factors in enumerate(FACTORS):
        for names, factor in ((LINKS, factors["links"]), (CASES, factors["cases"])):
            for name in names:
                mass[scene.body(name, world)] *= factor
                inertia[scene.body(name, world)] *= factor
        mu[shape_world == world] *= factors["friction"]
        gain[world * nu : (world + 1) * nu, 0] *= factors["gains"]
        bias[world * nu : (world + 1) * nu, 1:3] *= factors["gains"]
    model.body_mass.assign(mass)
    model.body_inertia.assign(inertia)
    model.shape_material_mu.assign(mu)
    model.mujoco.actuator_gainprm.assign(gain)
    model.mujoco.actuator_biasprm.assign(bias)
    scene.solver.notify_model_changed(CHANGED)


def written(factors):
    root = tree.fromstring(reference.XML["small"])
    for body in root.iter("body"):
        if body.get("name") in LINKS:
            inertial = body.find("inertial")
            inertial.set("mass", repr(float(inertial.get("mass")) * factors["links"]))
            inertial.set("diaginertia", " ".join(repr(float(v) * factors["links"]) for v in inertial.get("diaginertia").split()))
        if body.get("name") in CASES:
            geom = body.find("geom")
            geom.set("mass", repr(float(geom.get("mass")) * factors["cases"]))
    for geom in root.iter("geom"):
        geom.set("friction", f"{factors['friction']!r} 0.005 0.0001")
    for actuator in root.find("actuator"):
        actuator.set("gainprm", repr(float(actuator.get("gainprm")) * factors["gains"]))
        actuator.set("biasprm", " ".join(repr(float(v) * factors["gains"]) for v in actuator.get("biasprm").split()))
    return tree.tostring(root, encoding="unicode")


def run(source, worlds, before=None):
    scene = Scene(source, worlds, "cpu")
    scene.start(reference.SMALL["qpos"], source)
    return scene, replay.run(scene, [STREAM] * worlds, [0] * worlds, before=before)


@pytest.fixture(scope="module")
def batched():
    return run(reference.XML["small"], len(FACTORS), randomise)


@pytest.mark.parametrize("world", range(len(FACTORS)))
def test_values_set_per_world_after_loading_match_them_written_in_the_file(batched, world):
    scene, notes_by_world = batched
    alone, notes_alone = run(written(FACTORS[world]), 1)
    for field in FIELDS:
        theirs = solver.row(getattr(scene.solver.mjw_model, field).numpy(), world)
        np.testing.assert_allclose(theirs, solver.row(getattr(alone.solver.mjw_model, field).numpy(), 0), rtol=1e-5, atol=1e-6, err_msg=field)
    # Float32 contacts carry a difference in the last digits to tens of micrometres, so this bar is above that noise.
    assert notes.gap(notes_by_world[world], notes_alone[0]) < 1e-4, FACTORS[world]
