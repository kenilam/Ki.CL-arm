import math

import mujoco_warp
import numpy as np
import warp as wp

from policy.frame import rotated
from policy.numbers import NUMBERS

GROUPS, HEIGHTS, SENSORS = NUMBERS["groups"], NUMBERS["heights"], NUMBERS["sensors"]
RANGE = NUMBERS["observation"]["range"]
MASK = wp.types.vector(length=6, dtype=wp.float32)
# Far below the floor, where no height ray reaches the case a copy holds while they're cast (D340).
AWAY = -1000.0


def points():
    span = math.ceil(HEIGHTS["radius"] / HEIGHTS["step"])
    line = [HEIGHTS["offset"] + (index - span) * HEIGHTS["step"] for index in range(2 * span + 1)]
    return [(x, y) for y in line for x in line if math.hypot(x, y) <= HEIGHTS["radius"]]


def seeing(groups):
    return MASK(*[1.0 if group in groups else 0.0 for group in range(6)])


class Cast:
    """Every copy's rays at once with MuJoCo Warp's own `rays`, which leaves geoms out by group as our engine's MuJoCo does (D339)."""

    def __init__(self, scene):
        solver = scene.solver
        self.model, self.data, self.worlds, self.device = solver.mjw_model, solver.mjw_data, scene.worlds, scene.model.device
        down = points()
        self.down = (
            wp.array([[wp.vec3(x, y, HEIGHTS["start"]) for x, y in down]], dtype=wp.vec3, device=self.device),
            wp.array([[wp.vec3(0.0, 0.0, -1.0)] * len(down)], dtype=wp.vec3, device=self.device),
        )
        sites = [solver.mj_model.site(index).name.split("/")[-1].rsplit("_", 1)[0] for index in range(solver.mj_model.nsite)]
        self.sites = [sites.index(site) for site in SENSORS["sites"]]
        self.directions = np.array(SENSORS["directions"])

    def cast(self, start, direction, groups):
        count = start.shape[1]
        distance = wp.zeros((self.worlds, count), dtype=float, device=self.device)
        geom = wp.zeros((self.worlds, count), dtype=int, device=self.device)
        normal = wp.zeros((self.worlds, count), dtype=wp.vec3, device=self.device)
        unused = wp.full(count, -1, dtype=int, device=self.device)
        mujoco_warp.rays(self.model, self.data, start, direction, seeing(groups), True, unused, distance, geom, normal)
        return geom.numpy(), distance.numpy()

    def heights(self, held=None):
        """What each copy's height rays meet first on their way down, the arm and, for the cast only, the case it holds left out, given as copy to geom (D340); -1 and 0 where a ray meets nothing."""
        positions = self.data.geom_xpos
        kept = positions.numpy()
        moved = kept.copy()
        for world, geom in (held or {}).items():
            moved[world, geom, 2] = AWAY
        positions.assign(moved)
        geom, distance = self.cast(*self.down, [group for group in range(6) if group != GROUPS["arm"]])
        positions.assign(kept)
        return geom, np.where(geom < 0, 0.0, HEIGHTS["start"] - distance)

    def sensors(self):
        """Each copy's sensors' fans, the obstacles and walkers alone seen: [copies, sensors, rays] of geoms and distances, a ray that meets nothing within range reading the range."""
        at = self.data.site_xpos.numpy()[:, self.sites]
        turned = rotated(self.data.site_xquat.numpy()[:, self.sites], self.directions)
        rays = len(self.directions)
        start = np.repeat(at[:, :, None], rays, axis=2).reshape(self.worlds, -1, 3)
        geom, distance = self.cast(
            wp.array(start, dtype=wp.vec3, device=self.device),
            wp.array(turned.reshape(self.worlds, -1, 3), dtype=wp.vec3, device=self.device),
            [GROUPS["obstacles"], GROUPS["walkers"]],
        )
        missed = (geom < 0) | (distance > RANGE)
        shape = (self.worlds, len(self.sites), rays)
        return np.where(missed, -1, geom).reshape(shape), np.where(missed, RANGE, distance).reshape(shape)
