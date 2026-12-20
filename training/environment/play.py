import torch

from policy.numbers import NUMBERS

STEPS, TICK = NUMBERS["steps"], NUMBERS["tick"]


def play(scene, moving, start, end, lead):
    """One tick of every copy: its next record stood, then the tick's steps, each joint's target ramped from `start`
    to `end` and each motor set ahead by `lead`, its kv over kp, of the ramp's speed, as the rules arm's are (D289)."""
    change = end - start
    ahead = torch.as_tensor(lead, dtype=end.dtype) * change / (STEPS * TICK)
    moving.show()
    for step in range(1, STEPS + 1):
        scene.drive((start + change * step / STEPS + ahead).numpy())
        moving.stride()
        scene.step(TICK)
