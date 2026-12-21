import torch

from policy import given
from policy.judge import judge
from policy.limiter import limit
from policy.numbers import NUMBERS
from policy.observation import observe, rays
from policy.suction import suction

LEVEL = (0, 0, 0, 1)


def lift(pad_at, slow, slow_at):
    """Whether each copy's slow start keeps its cap, lifted once the pad is `lift` from where it began (D368), as our
    engine's."""
    return slow & ((pad_at - slow_at).norm(dim=-1) < NUMBERS["speed"]["lift"])


def before(reading, goal, carried):
    """Each copy's tick before the network, as our engine's (D343): the job judged, then what the policy reads, with
    what carries on and what the judge weighed, which training scores the tick by (D347)."""
    verdict, reason, w = judge(**given.judge(reading, goal, carried))
    judged = {key: w[key] for key in ("seconds", "has_best", "best", "since", "picked", "picked_at")}
    judged["slow"] = lift(reading["pad_at"], carried["slow"], carried["slow_at"])
    observation = torch.cat([observe(**given.observation(reading, goal, {**carried, **judged})),
                             rays(reading["distances"], reading["heights"])], -1)
    last = {
        "last": torch.ones_like(reading["holding"]), "last_pad_at": reading["pad_at"],
        "last_pad_quaternion": reading["pad_quaternion"], "last_goal": reading["placed"],
        "last_goal_at": reading["placed_at"], "last_goal_quaternion": reading["placed_quaternion"],
    }
    return verdict, reason, observation, {**carried, **judged, **last}, w


def after(reading, numbers, carried):
    """Each copy's tick after the network, as our engine's (D343, D359, D376): its numbers held to -1..1, the
    vacuum's after adding +1 while the valve is open and -1 while it's shut, the joints' targets through the limiter,
    then the valve through suction, with what carries on."""
    valve = given.suction(reading, numbers, carried)
    target, change, cut = limit(**given.limiter(reading, numbers, carried))
    open, event = suction(**valve)
    return cut, {**carried, "target": target, "change": change, "open": open, "event": event,
                 "vacuum": valve["vacuum"]}


def begin(reading):
    """What each copy carries into its first tick on a new goal, as our engine's."""
    joints, flag = reading["joints"], torch.zeros_like(reading["holding"])
    zeros, at = torch.zeros_like(joints[:, 0]), torch.zeros_like(reading["pad_at"])
    level = torch.tensor(LEVEL, dtype=joints.dtype).expand_as(reading["pad_quaternion"])
    return {
        "seconds": zeros, "has_best": flag, "best": zeros, "since": zeros, "picked": flag, "picked_at": at,
        "last": flag, "last_pad_at": at, "last_pad_quaternion": level, "last_goal": flag, "last_goal_at": at,
        "last_goal_quaternion": level, "target": joints, "change": torch.zeros_like(joints),
        "open": reading["vacuum"] > 0, "event": torch.zeros_like(zeros, dtype=torch.long), "vacuum": zeros,
        "slow": flag, "slow_at": at,
    }
