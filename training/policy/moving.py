import newton
import numpy as np
import warp as wp

from policy import load
from policy.kernels import carry, stand
from policy.numbers import NUMBERS
from policy.records import records

# A cell holds a record for every tick of the judge's time (D303).
RECORDS = round(NUMBERS["judge"]["progress"]["late"] / (NUMBERS["steps"] * NUMBERS["tick"]))


class Moving:
    """What moves in each copy by its cell's records (D306): each copy's records held in a slot of its own on the
    device as it takes a cell, and every copy's next record shown at each tick by one kernel (D345), the others' cases
    on spares and the walkers on theirs, the walkers carried along their velocity every step (D337)."""

    def __init__(self, scene, stock):
        self.scene, worlds, device = scene, scene.worlds, scene.model.device
        names = [name for kind in ("spares", "walkers") for name in stock.kinds[kind]]
        self.names = [load.same(name) for name in names]
        self.slots = {"spares": len(stock.kinds["spares"]), "walkers": len(stock.kinds["walkers"]), "records": RECORDS}
        joints = np.array([[stock.joint[name][world] for name in names] for world in range(worlds)], np.int32).reshape(worlds, -1)
        shapes = np.array([[stock.shape[name][world] for name in names] for world in range(worlds)], np.int32).reshape(worlds, -1)
        self.parked = [(stock.parked["joint_X_p"][joints[world]], stock.parked["shape_scale"][shapes[world]]) for world in range(worlds)]
        self.joints, self.shapes = (wp.array(one, dtype=wp.int32, device=device) for one in (joints, shapes))
        self.walking = wp.array(joints[:, self.slots["spares"]:].reshape(-1), dtype=wp.int32, device=device)
        shape = (worlds, RECORDS, len(names))
        self.placed = wp.zeros(shape, dtype=wp.transform, device=device)
        self.sized = wp.zeros(shape, dtype=wp.vec3, device=device)
        self.speeds = wp.zeros((worlds, RECORDS, self.slots["walkers"]), dtype=wp.vec3, device=device)
        self.carried = wp.zeros(worlds * self.slots["walkers"], dtype=wp.vec3, device=device)
        self.at, self.length, self.last = (np.zeros(worlds, np.int32) for _ in range(3))
        self.shows, self.ids = np.full((worlds, RECORDS, len(names)), -1, np.int16), [[] for _ in range(worlds)]
        walkers = stock.kinds["walkers"]
        radius, half = stock.parked["shape_scale"][stock.shape[walkers[0]][0]][:2] if walkers else (0.0, 0.0)
        # A walker is built at the height every walker's proportions come from.
        self.share = radius / (2 * (half + radius)) if walkers else 0.0

    def take(self, cells, own):
        """Puts each copy's records of `cells`, copy to cell, in its slot, from its first record on; `own` holds the
        ids of the cases each of those copies holds itself."""
        device = self.scene.model.device
        for world, cell in cells.items():
            one = records(cell, own[world], self.parked[world], self.slots, self.share)
            for target, key, dtype in ((self.placed, "placed", wp.transform), (self.sized, "sized", wp.vec3), (self.speeds, "speeds", wp.vec3)):
                rows = one[key].reshape(-1, one[key].shape[-1])
                if len(rows):
                    wp.copy(target, wp.array(rows, dtype=dtype, device=device), dest_offset=world * len(rows))
            self.at[world], self.length[world], self.last[world] = 0, len(cell["moving"]), -1
            self.shows[world], self.ids[world] = one["shows"], one["ids"]

    def show(self, shown=None):
        """Stands the next record of every copy, or of those `shown` marks, a copy past its last record keeping it."""
        model, device = self.scene.model, self.scene.model.device
        shown = np.ones(self.scene.worlds, bool) if shown is None else shown
        at, length = (wp.array(one, dtype=wp.int32, device=device) for one in (self.at, np.where(shown, self.length, 0)))
        if self.joints.shape[1]:
            wp.launch(stand, dim=self.joints.shape, inputs=[at, length, self.placed, self.sized, self.speeds, self.joints, self.shapes, self.slots["spares"]],
                      outputs=[model.joint_X_p, model.shape_scale, self.carried])
        self.last = np.where(shown & (self.at < self.length), self.at, self.last)
        self.at += shown
        self.scene.solver.notify_model_changed(newton.ModelFlags.SHAPE_PROPERTIES)

    def shown(self, world):
        """What each spare and walker of copy `world` shows, by its name, as the cell calls it."""
        if self.last[world] < 0:
            return {}
        return {name: self.ids[world][index] for name, index in zip(self.names, self.shows[world, self.last[world]]) if index >= 0}

    def stride(self):
        """Carries every walker of every copy along its velocity for one step, on the device; Newton poses them from their frames each step."""
        if self.walking.shape[0]:
            wp.launch(carry, dim=self.walking.shape[0], inputs=[self.walking, self.carried, NUMBERS["tick"]], outputs=[self.scene.model.joint_X_p])
