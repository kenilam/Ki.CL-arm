import numpy as np

from policy import load

FREE = ["cases"]
PARKED = ["joint_q", "joint_X_p", "shape_transform", "shape_scale", "body_mass", "body_inertia", "shape_material_mu"]
MOTORS = ["gravcomp", "actuator_gainprm", "actuator_biasprm"]
MOVED = ["boxes", "cones", "spares", "walkers"]
STANDING = ["pallets", "belts"]


def named(names, kind):
    return [name for cone in names["cones"] for name in cone["names"]] if kind == "cones" else names[kind]


class Stock:
    """Where each body of a set's stock (D324) sits in a scene's arrays, copy by copy, and as the scene file parks it (D336)."""

    def __init__(self, scene, names):
        model = scene.model
        self.names = names
        self.cones = {(cone["radius"], cone["height"]): cone["names"] for cone in names["cones"]}
        self.kinds = {kind: named(names, kind) for kind in FREE + MOVED + STANDING}
        joints = {int(body): joint for joint, body in enumerate(model.joint_child.numpy())}
        owners, worlds = model.shape_body.numpy(), model.shape_world.numpy()
        self.shapes = [np.flatnonzero(worlds == world) for world in range(scene.worlds)]
        motors = len(scene.arm_q[0])
        self.actuators = [np.arange(world * motors, (world + 1) * motors) for world in range(scene.worlds)]
        labels = np.array(load.names(model.shape_label))
        geoms = scene.solver.mjc_geom_to_newton_shape.numpy()
        body2 = model.mujoco.equality_constraint_body2.numpy()
        starts, speeds = model.joint_q_start.numpy(), model.joint_qd_start.numpy()
        self.body, self.joint, self.shape, self.geom, self.q, self.qd, self.weld = ({} for _ in range(7))
        for kind in FREE + MOVED:
            for name in self.kinds[kind]:
                self.body[name] = np.array([scene.body(name, world) for world in range(scene.worlds)])
                self.joint[name] = np.array([joints[body] for body in self.body[name]])
                self.shape[name] = np.array([int(np.flatnonzero(owners == body)[0]) for body in self.body[name]])
        for kind in STANDING:
            for name in self.kinds[kind]:
                self.shape[name] = np.array([
                    int(np.flatnonzero((labels == load.same(name)) & (worlds == world))[0]) for world in range(scene.worlds)
                ])
        for name in self.kinds["cases"]:
            self.q[name], self.qd[name] = starts[self.joint[name]], speeds[self.joint[name]]
            self.weld[name] = np.array([int(np.flatnonzero(body2 == body)[0]) for body in self.body[name]])
            # A case's geom has the same number in every copy's MuJoCo model.
            self.geom[name] = int(np.flatnonzero(geoms[0] == self.shape[name][0])[0])
        self.parked = {
            **{field: getattr(model, field).numpy().copy() for field in PARKED},
            **{field: getattr(model.mujoco, field).numpy().copy() for field in MOTORS},
        }

    def park(self, arrays, world):
        """Every body of `world`'s stock back as the scene file has it: still, at its built size, a case's weld off,
        and the copy's friction and motors as the file has them."""
        parked = self.parked
        shapes, rows = self.shapes[world], self.actuators[world]
        arrays["shape_material_mu"][shapes] = parked["shape_material_mu"][shapes]
        for field in ("actuator_gainprm", "actuator_biasprm"):
            arrays[field][rows] = parked[field][rows]
        for name in self.kinds["cases"]:
            q, qd, body, weld = self.q[name][world], self.qd[name][world], self.body[name][world], self.weld[name][world]
            arrays["joint_q"][q : q + 7] = parked["joint_q"][q : q + 7]
            arrays["joint_qd"][qd : qd + 6] = 0
            for field in ("body_mass", "body_inertia", "gravcomp"):
                arrays[field][body] = parked[field][body]
            arrays["equality_constraint_enabled"][weld] = False
        for kind in MOVED:
            for name in self.kinds[kind]:
                joint = self.joint[name][world]
                arrays["joint_X_p"][joint] = parked["joint_X_p"][joint]
        for kind in STANDING:
            for name in self.kinds[kind]:
                shape = self.shape[name][world]
                arrays["shape_transform"][shape] = parked["shape_transform"][shape]
        for name in self.shape:
            shape = self.shape[name][world]
            arrays["shape_scale"][shape] = parked["shape_scale"][shape]
