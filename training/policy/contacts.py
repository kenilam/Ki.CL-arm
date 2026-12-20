import numpy as np

from policy import load
from policy.judge import KINDS
from policy.numbers import NUMBERS

OBSTACLES = ["boxes", "cones"]


class Contacts:
    """What each side of every copy's contacts is, as our engine names it (D282): the pad, another link of the arm,
    the case the pad carries, the goal's case, whether the copy has it as a body of its own or shows it on a spare,
    an obstacle or a person walking that the copy's cell has, or the pile."""

    def __init__(self, scene, stock):
        solver, model = scene.solver, scene.model
        shapes = solver.mjc_geom_to_newton_shape.numpy()[0]
        owners = model.shape_body.numpy()
        bodies, labels = load.names(model.body_label), load.names(model.shape_label)
        self.names = [None if shape < 0 else bodies[owners[shape]] if owners[shape] >= 0 else labels[shape] for shape in shapes]
        self.geom = {}
        for geom, name in enumerate(self.names):
            self.geom.setdefault(name, geom)
        mj = solver.mj_model
        pad = int(np.flatnonzero(solver.mjc_body_to_newton.numpy()[0] == scene.body(NUMBERS["tool"]["link"], 0))[0])
        owner = mj.geom_bodyid
        self.pad, self.arm = owner == pad, mj.body_rootid[owner] == mj.body_rootid[pad]
        walkers = {load.same(name) for name in stock.kinds["walkers"]}
        obstacles = {load.same(name) for kind in OBSTACLES for name in stock.kinds[kind]}
        self.walker = np.array([name in walkers for name in self.names])
        self.obstacle = np.array([name in obstacles for name in self.names])

    def named(self, labels):
        """Which geoms each copy's cell names, copy by geom."""
        named = np.zeros((len(labels), len(self.names)), bool)
        for world, one in enumerate(labels):
            named[world, [self.geom[name] for name in one if name in self.geom]] = True
        return named

    def kinds(self, solver, named, carried, goal):
        """Every contact's two sides as indices into KINDS, copy by copy, padded with -1 to the most any copy has,
        `carried` and `goal` being each copy's geom of that kind, or -1."""
        contact = solver.mjw_data.contact
        count = int(solver.mjw_data.nacon.numpy()[0])
        # MuJoCo Warp also writes points further apart than the margin, which its solver leaves out as MuJoCo never lists them.
        active = contact.dist.numpy()[:count] < contact.includemargin.numpy()[:count]
        worlds, geoms = contact.worldid.numpy()[:count][active], contact.geom.numpy()[:count][active]
        count = len(worlds)
        own = named[worlds[:, None], geoms]
        kinds = np.select(
            [self.pad[geoms], self.arm[geoms], geoms == carried[worlds, None], geoms == goal[worlds, None],
             self.walker[geoms] & own, self.obstacle[geoms] & own],
            [KINDS.index(kind) for kind in ("pad", "arm", "carried", "goal", "walker", "obstacle")],
            KINDS.index("pile"),
        )
        copies = len(named)
        counts = np.bincount(worlds, minlength=copies)
        padded = np.full((copies, max(1, int(counts.max(initial=0))), 2), -1)
        order = np.argsort(worlds, kind="stable")
        slots = np.arange(count) - np.repeat(np.cumsum(counts) - counts, counts)
        padded[worlds[order], slots] = kinds[order]
        return padded
