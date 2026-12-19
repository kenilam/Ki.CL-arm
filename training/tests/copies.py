import numpy as np

from policy import load
from policy.cast import Cast
from policy.cell import write
from policy.moving import Moving
from policy.numbers import NUMBERS
from policy.read import Read
from policy.scene import Scene
from policy.stock import Stock
from tests import readings


class Copies:
    def __init__(self, source, names, worlds):
        self.scene = Scene(source, worlds, "cpu")
        self.stock = Stock(self.scene, names)
        self.moving, self.cast = Moving(self.scene, self.stock), Cast(self.scene)
        self.read = Read(self.scene, self.stock, self.cast)
        model = self.scene.model
        self.shapes = load.names(model.shape_label)
        self.bodies = load.names(model.body_label)
        self.owners = model.shape_body.numpy()

    def play(self, given, moments):
        scene, tick = self.scene, NUMBERS["tick"]
        self.placed = write(scene, self.stock, given)
        own = {world: one["own"] for world, one in self.placed.items()}
        joints = np.stack([given[world]["arm"]["joints"] for world in range(scene.worlds)])
        reads = {round(moment / tick): moment for moment in moments}
        read = {}
        for step in range(max(reads)):
            record = step // NUMBERS["steps"]
            if step % NUMBERS["steps"] == 0:
                self.moving.show({world: cell["moving"][record] for world, cell in given.items() if record < len(cell["moving"])}, own)
            self.moving.stride()
            scene.drive(joints)
            scene.step(tick)
            if step + 1 in reads:
                read[reads[step + 1]] = self.moment(given)
        return read

    def label(self, world, geom):
        shape = int(self.scene.solver.mjc_geom_to_newton_shape.numpy()[world][geom])
        owner = int(self.owners[shape])
        name = self.bodies[owner] if owner >= 0 else self.shapes[shape]
        return {**self.placed[world]["labels"], **self.moving.shown[world]}.get(name, name)

    def moment(self, given):
        scene, stock = self.scene, self.stock
        labels = [{**self.placed[world]["labels"], **self.moving.shown[world]} for world in range(scene.worlds)]
        cells = [given[world] for world in range(scene.worlds)]
        reading = self.read(labels, [cell["goal"]["case"] for cell in cells], [cell["arm"]["vacuum"] for cell in cells])
        holding = self.read.held()
        held = {world: stock.geom[one["held"]] for world, one in self.placed.items() if one["held"]}
        hit, heights = self.cast.heights(held)
        seen, distances = self.cast.sensors()
        read = []
        for world in range(scene.worlds):
            named = labels[world]
            read.append({
                "reading": {key: value[world] for key, value in reading.items()},
                "held": holding[world] and named.get(load.same(holding[world])),
                "seen": readings.seen(self.read, named, reading["seen"][world]),
                "joints": scene.arm()[world].tolist(),
                "bodies": {cell: scene.pose(scene.body(name, world)) for name, cell in named.items() if name in self.bodies},
                "heights": [None if geom < 0 else (self.label(world, geom), height) for geom, height in zip(hit[world], heights[world])],
                "sensors": [
                    {"distances": far, "seen": {self.label(world, geom) for geom in met if geom >= 0}}
                    for met, far in zip(seen[world], distances[world])
                ],
            })
        return read
