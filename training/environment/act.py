import torch

from environment.play import play
from environment.score import accelerated
from environment.valve import valve
from policy.tick import after


def act(copies, numbers):
    """Every copy's numbers carried out in its world: held a tick in a copy with delay, through the tick's second
    half, the valve and the targets ramped over the tick's steps (D289). Gives whether the limiter cut each copy, what
    carries on, the numbers to hold back for the next tick and the acceleration let through (D377)."""
    jobs, delayed = copies.jobs, torch.as_tensor(copies.jobs.values["delay"]).unsqueeze(-1)
    acted = torch.where(delayed, copies.last, numbers)
    start, last_change = copies.carried["target"], copies.carried["change"]
    cut, carried = after(copies.reading, acted, copies.slow, copies.carried)
    valve(copies.scene, copies.stock, carried["event"].numpy(), jobs.goals, copies.read.held())
    jobs.vacuum = carried["open"].numpy().astype(float)
    play(copies.scene, copies.moving, start, carried["target"], jobs.lead)
    return cut, carried, numbers.clone(), accelerated(carried["change"], last_change)
