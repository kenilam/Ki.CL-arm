import torch
from torch.nn import functional

from loop.networks import batch, policy_network
from rounds.lessons import NUMBERS

# Where the policy reads that its pad holds a case, and each joint's last change (D268).
HOLDING, CHANGE = 18, slice(20, 25)


def waits(rows, wait):
    """The ticks where the rules arm holds its case, all but still, and only waits, on something the policy doesn't
    read. A copy fitted on them learns to stand beside the spot and hold (D441)."""
    asked = rows[:, -NUMBERS:]
    return ((rows[:, HOLDING] > 0) & (asked[:, -1] >= -1) & (rows[:, CHANGE].abs().amax(-1) < wait["change"])
            & (asked[:, :-1].abs().amax(-1) < wait["asked"]))


def off(said, asked, settings):
    """How far a batch's numbers are from the lessons'. The valve is fitted as a decision, let go or not: a lesson
    lets go on one tick among many that read nearly the same, so a squared error settles short of the number that
    lets go. While it holds, its number is pulled back to 0, and below `low` it's pulled up."""
    # Slices are copied, since this loss refuses one that isn't whole in memory on a Mac's GPU.
    valve, given = settings["valve"], said[:, -1]
    joints = functional.smooth_l1_loss(said[:, :-1].contiguous(), asked[:, :-1].clamp(-1, 1).contiguous(),
                                       beta=settings["joints"])
    decided = functional.binary_cross_entropy_with_logits((valve["at"] - given) / valve["width"],
                                                          (asked[:, -1] < -1).float())
    return joints + valve["weight"] * (decided + (given.relu() ** 2).mean() + ((valve["low"] - given).relu() ** 2).mean())


def fit(rows, seed, loop, settings):
    """A policy fitted from fresh weights on every lesson so far, since one fitted on from a copy's weights plays worse
    (D441). Each tick is drawn alike, but for `letting` of each batch, drawn from the ticks that let go."""
    device = settings["device"]
    torch.manual_seed(seed)
    actor = policy_network(batch({"policy": torch.zeros(1, rows.shape[1] - NUMBERS)}, "cpu"), loop)
    net, releases = actor.mlp.to(device), (rows[:, -1] < -1).nonzero()[:, 0]
    optimiser, letting = torch.optim.Adam(net.parameters()), int(settings["batch"] * settings["letting"])
    for step in range(settings["steps"]):
        for group in optimiser.param_groups:
            group["lr"] = settings["rate"] * (1 - step / settings["steps"]) + settings["last"]
        at = torch.randint(len(rows), (settings["batch"],))
        at[:letting] = releases[torch.randint(len(releases), (letting,))]
        drawn = rows[at].to(device)
        loss = off(net(drawn[:, :-NUMBERS].contiguous()), drawn[:, -NUMBERS:], settings)
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
    net.to("cpu")
    return actor.state_dict()
