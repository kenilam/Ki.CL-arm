import numpy as np

from policy.cell import write
from tests.environment import SET, built

FIELDS = {"body_mass": "model", "shape_material_mu": "model", "actuator_gainprm": "mujoco", "actuator_biasprm": "mujoco"}


def arrays(copies):
    model = copies.scene.model
    return {name: getattr(model if owner == "model" else model.mujoco, name).numpy().copy() for name, owner in FIELDS.items()}


def test_a_copys_values_scale_its_cases_friction_and_motors_and_a_cell_written_after_puts_ours_back():
    copies = built([0, 0])
    stock, cases = copies.stock, len(copies.stock.kinds["cases"])
    values = {"masses": np.linspace(0.6, 1.4, cases), "friction": 0.7, "kp": np.linspace(0.8, 1.2, 5),
              "kv": np.linspace(1.3, 0.9, 5), "delay": False}
    write(copies.scene, stock, copies.moving, {1: SET.cell(0)}, {1: values})
    varied = arrays(copies)
    bodies = [[stock.body[name][world] for name in stock.kinds["cases"]] for world in (0, 1)]
    np.testing.assert_allclose(varied["body_mass"][bodies[1]], varied["body_mass"][bodies[0]] * values["masses"], rtol=1e-6)
    np.testing.assert_allclose(varied["shape_material_mu"][stock.shapes[1]], varied["shape_material_mu"][stock.shapes[0]] * 0.7, rtol=1e-6)
    ours, theirs = (stock.actuators[world] for world in (0, 1))
    gain, bias = varied["actuator_gainprm"], varied["actuator_biasprm"]
    np.testing.assert_allclose(gain[theirs, 0], gain[ours, 0] * values["kp"], rtol=1e-6)
    np.testing.assert_allclose(bias[theirs, 1:3], bias[ours, 1:3] * np.column_stack([values["kp"], values["kv"]]), rtol=1e-6)
    write(copies.scene, stock, copies.moving, {1: SET.cell(0)})
    again = arrays(copies)
    np.testing.assert_array_equal(again["body_mass"][bodies[1]], again["body_mass"][bodies[0]])
    np.testing.assert_array_equal(again["shape_material_mu"][stock.shapes[1]], again["shape_material_mu"][stock.shapes[0]])
    for name in ("actuator_gainprm", "actuator_biasprm"):
        np.testing.assert_array_equal(again[name][theirs], again[name][ours])
