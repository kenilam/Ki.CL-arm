import numpy as np
import torch

from environment.critic.bodies import apart, bodies, frame, placed, sizes
from environment.critic.nearest import nearest
from environment.critic.walkers import walkers
from policy import load
from policy.axes import axes
from policy.judge import JUDGE
from policy.numbers import NUMBERS
from policy.observation import heading
from policy.suction import link

RECORD = NUMBERS["steps"] * NUMBERS["tick"]


class Critic:
    """What the judging network reads beside the policy's numbers (D350, D364), each slot flagged and measured from
    the pad at the observation's scales: the nearest cases the copy holds, with their mass, speed and spin; the
    nearest of the others' cases passing by; the nearest walkers, with their speed, height and where their records
    put them ahead; then the copy's friction, gains and delay, how long its job has before it's late and how long
    since its best distance last improved."""

    def __init__(self, copies, settings):
        self.copies, self.settings = copies, settings
        self.cases, self.spares, self.walkers = (bodies(copies.stock, kind) for kind in ("cases", "spares", "walkers"))
        self.names = [load.same(name) for name in copies.stock.kinds["cases"]]
        self.aheads = [round(seconds / RECORD) for seconds in settings["ahead"]]

    def __call__(self):
        copies, settings, scales = self.copies, self.settings, self.settings["scales"]
        scene, moving, reading, jobs = copies.scene, copies.moving, copies.reading, copies.jobs
        pad_at = reading["pad_at"]
        facing = heading(link(axes(reading["pad_quaternion"]), NUMBERS["tool"]["across"]))
        state, model = scene.state[0], scene.model
        body, shape = self.cases
        at, quaternion = frame(state.body_q.numpy()[body])
        moved = torch.as_tensor(state.body_qd.numpy()[body])
        held = np.array([[name in labels for name in self.names] for labels in jobs.labels]).reshape(body.shape)
        cases = torch.cat([
            placed(at, quaternion, sizes(model.shape_scale.numpy()[shape]), pad_at, facing),
            torch.as_tensor(model.body_mass.numpy()[body]).unsqueeze(-1) / scales["mass"],
            moved[..., [1, 2, 0]] / scales["speed"], moved[..., [4, 5, 3]] / scales["spin"],
        ], -1)
        body, shape = self.spares
        spare_at, spare_quaternion = frame(state.body_q.numpy()[body])
        rows, last = np.arange(scene.worlds)[:, None], np.maximum(moving.last, 0)[:, None]
        shown = (moving.last >= 0)[:, None] & (moving.shows[rows, last, np.arange(body.shape[1])] >= 0)
        passing = placed(spare_at, spare_quaternion, sizes(model.shape_scale.numpy()[shape]), pad_at, facing)
        walking, walker_at, there = walkers(copies, *self.walkers, pad_at, scales, self.aheads)
        seconds, progress = copies.carried["seconds"], JUDGE["progress"]
        values = jobs.values
        return torch.cat([
            copies.observation["policy"],
            nearest(cases.float(), apart(at, pad_at, held), settings["cases"]),
            nearest(passing.float(), apart(spare_at, pad_at, shown), settings["passing"]),
            nearest(walking.float(), apart(walker_at, pad_at, there), settings["walkers"]),
            torch.as_tensor(np.column_stack([values["friction"], values["kp"], values["kv"], values["delay"]]),
                            dtype=torch.float32),
            ((progress["late"] - seconds) / progress["late"]).unsqueeze(-1),
            ((seconds - copies.carried["since"]) / progress["seconds"]).unsqueeze(-1),
        ], -1)
