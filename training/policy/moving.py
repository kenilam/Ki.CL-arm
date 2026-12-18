import newton
import numpy as np
import warp as wp

from policy import frame, load
from policy.numbers import NUMBERS


@wp.kernel
def carry(joints: wp.array(dtype=wp.int32), velocity: wp.array(dtype=wp.vec3), step: float, frames: wp.array(dtype=wp.transform)):
    one = wp.tid()
    held = frames[joints[one]]
    frames[joints[one]] = wp.transform(wp.transform_get_translation(held) + velocity[one] * step, wp.transform_get_rotation(held))


class Moving:
    """What moves in each copy by its cell's records (D306): others' cases shown on spares at each record, walkers carried along their velocity every step (D337)."""

    def __init__(self, scene, stock):
        self.scene, self.stock = scene, stock
        walkers = stock.kinds["walkers"]
        self.joints = wp.array(
            np.array([stock.joint[name][world] for world in range(scene.worlds) for name in walkers], np.int32),
            dtype=wp.int32,
            device=scene.model.device,
        )
        self.velocity = np.zeros((scene.worlds * len(walkers), 3), np.float32)
        self.carried = wp.array(self.velocity, dtype=wp.vec3, device=scene.model.device)
        radius, half = stock.parked["shape_scale"][stock.shape[walkers[0]][0]][:2] if walkers else (0.0, 0.0)
        # A walker is built at the height every walker's proportions come from.
        self.share = radius / (2 * (half + radius)) if walkers else 0.0
        self.shown = {world: {} for world in range(scene.worlds)}

    def show(self, records, own):
        """Stands each copy's record of `records`, copy to record: the others' cases on spares and the walkers on theirs, every spare and walker left over parked."""
        model, stock = self.scene.model, self.stock
        frames, scales = model.joint_X_p.numpy(), model.shape_scale.numpy()
        parked = stock.parked
        walkers = stock.kinds["walkers"]
        for world, record in records.items():
            others = [one for one in record["others"] if one["id"] not in own[world]]
            self.shown[world] = {}
            for index, name in enumerate(stock.kinds["spares"]):
                joint, shape = stock.joint[name][world], stock.shape[name][world]
                frames[joint], scales[shape] = parked["joint_X_p"][joint], parked["shape_scale"][shape]
                if index < len(others):
                    one = others[index]
                    frames[joint] = [*frame.point(one["at"]), *frame.turn(one["quaternion"])]
                    scales[shape] = frame.halves(one["size"])
                    self.shown[world][load.same(name)] = one["id"]
            for index, name in enumerate(walkers):
                joint, shape = stock.joint[name][world], stock.shape[name][world]
                frames[joint], scales[shape] = parked["joint_X_p"][joint], parked["shape_scale"][shape]
                self.velocity[world * len(walkers) + index] = 0.0
                if index < len(record["walkers"]):
                    one = record["walkers"][index]
                    height, across = one["height"], one["height"] * self.share
                    frames[joint] = [one["at"]["z"], one["at"]["x"], height / 2, 0.0, 0.0, 0.0, 1.0]
                    scales[shape] = [across, height / 2 - across, 0.0]
                    self.velocity[world * len(walkers) + index] = [one["velocity"]["z"], one["velocity"]["x"], 0.0]
                    self.shown[world][load.same(name)] = one["id"]
        model.joint_X_p.assign(frames)
        model.shape_scale.assign(scales)
        self.carried.assign(self.velocity)
        self.scene.solver.notify_model_changed(newton.ModelFlags.SHAPE_PROPERTIES)

    def stride(self):
        """Carries every walker of every copy along its velocity for one step, on the device; Newton poses them from their frames each step."""
        if self.joints.shape[0]:
            wp.launch(carry, dim=self.joints.shape[0], inputs=[self.joints, self.carried, NUMBERS["tick"]], outputs=[self.scene.model.joint_X_p])
