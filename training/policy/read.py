import numpy as np
import torch

from policy import load
from policy.contacts import Contacts
from policy.numbers import NUMBERS
from policy.poses import pad, placed

SENSED = ["boxes", "cones", "walkers"]


class Read:
    """Every copy's world read into the record our engine's controller reads (D267, D344), in the arm's frame, as
    the tick's halves take it."""

    def __init__(self, scene, stock, cast):
        self.scene, self.stock, self.cast = scene, stock, cast
        self.contacts = Contacts(scene, stock)
        self.cases = stock.kinds["cases"]
        self.case = {load.same(name): name for name in self.cases}
        self.pad = np.array([scene.body(NUMBERS["tool"]["link"], world) for world in range(scene.worlds)])
        self.sensed = [self.contacts.geom[load.same(name)] for kind in SENSED for name in stock.kinds[kind]]
        # One more slot past the sensed ones takes every ray that meets nothing sensed.
        self.slot = np.full(len(self.contacts.names) + 1, len(self.sensed))
        self.slot[self.sensed] = np.arange(len(self.sensed))

    def held(self):
        """The case each copy's pad holds, by its name in the stock, or None."""
        enabled = self.scene.model.mujoco.equality_constraint_enabled.numpy()
        on = enabled[np.array([self.stock.weld[name] for name in self.cases]).T]
        return [self.cases[int(np.argmax(one))] if one.any() else None for one in on]

    def heights(self, held=None):
        """Each copy's heights, the case its pad holds, `held` or else as read, left out of the cast (D340)."""
        held = self.held() if held is None else held
        _, heights = self.cast.heights({world: self.stock.geom[name] for world, name in enumerate(held) if name})
        return heights

    def __call__(self, labels, goals, vacuum, dtype=torch.float32, heights=True):
        """Each copy read with `labels`, its cell's name for each body of the stock it uses, `goals`, the id of the
        case it takes or sets down or None, and `vacuum`, as its controller has it; without `heights`, the heights
        read as zeros, for a tick that casts them once after its takes (D380)."""
        scene, stock, contacts = self.scene, self.stock, self.contacts
        poses, held = scene.state[0].body_q.numpy(), self.held()
        aimed = [next((name for name, id in one.items() if goal is not None and id == goal), None) for one, goal in zip(labels, goals)]
        own = [self.case.get(name) for name in aimed]
        named = contacts.named(labels)
        carried = np.array([-1 if name is None else stock.geom[name] for name in held])
        goal = np.array([-1 if name is None else contacts.geom[name] for name in aimed])
        holds = [name is not None and one.get(load.same(name)) == id for name, one, id in zip(held, labels, goals)]
        at, quaternion = pad(poses[self.pad])
        placement = placed(scene, stock, poses, own)
        geoms, distances = self.cast.sensors()
        seen = np.zeros((scene.worlds, len(self.sensed) + 1), bool)
        seen[np.arange(scene.worlds)[:, None], self.slot[geoms.reshape(scene.worlds, -1)]] = True
        numbers = {
            "joints": scene.arm(), "speeds": scene.state[0].joint_qd.numpy()[scene.arm_qd], "pad_at": at,
            "pad_quaternion": quaternion, "vacuum": np.asarray(vacuum), "placed_at": placement["at"],
            "placed_quaternion": placement["quaternion"], "placed_size": placement["size"],
            "distances": distances.reshape(scene.worlds, -1),
            "heights": self.heights(held) if heights else np.zeros((scene.worlds, self.cast.down[0].shape[1])),
        }
        return {
            **{key: torch.tensor(np.asarray(value, float), dtype=dtype) for key, value in numbers.items()},
            "holding": torch.tensor([name is not None for name in held]),
            "held": torch.tensor(holds),
            "placed": torch.tensor([name is not None for name in own]),
            "contacts": torch.tensor(contacts.kinds(scene.solver, named, carried, goal)),
            "seen": torch.tensor(seen[:, :-1] & named[:, self.sensed]),
        }
