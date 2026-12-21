import torch

from cases import chains, judge, lift, limiter, observation, rays, suction
from policy import given
from policy.tick import after, before

PARTS = {"judge": judge, "lift": lift, "limiter": limiter, "observation": observation, "rays": rays,
         "suction": suction}


def batch(group, dtype):
    ticks = list(zip(*(one["ticks"] for one in group)))
    every = [tick for one in ticks for tick in one]
    ids = sorted({id for tick in every for sensor in tick["reading"]["sensors"] for id in sensor["seen"]}
                 | {id for tick in every for id in tick["goal"]["known"]})
    longest = max(1, max(len(tick["reading"]["contacts"]) for tick in every))
    return {
        "carried": chains.carried(group, dtype),
        "ticks": [{
            "reading": chains.reading([t["reading"] for t in one], [t["goal"] for t in one], ids, longest, dtype),
            "goal": chains.goal([t["goal"] for t in one], ids, dtype),
            "numbers": torch.tensor([t["numbers"] for t in one], dtype=dtype),
        } for one in ticks],
    }


def tensors(inputs, dtype):
    """The chains as the halves take them, in groups that run as many ticks and read as many rays, each with the
    indices of its chains."""
    groups = {}
    for at, one in enumerate(inputs):
        groups.setdefault((len(one["ticks"]), len(one["ticks"][0]["reading"]["heights"])), []).append(at)
    return [{"at": ats, **batch([inputs[at] for at in ats], dtype)} for ats in groups.values()]


def play(group):
    """Each tick of a group's chains through both halves, each fed its own outputs (D343, D351), with what each
    part was given."""
    carried = group["carried"]
    for tick in group["ticks"]:
        reading, goal, numbers = tick["reading"], tick["goal"], tick["numbers"]
        verdict, reason, observed, judged, _ = before(reading, goal, carried)
        cut, acted = after(reading, numbers, judged)
        yield {
            "verdict": verdict, "reason": reason, "observation": observed, "judged": judged, "cut": cut,
            "acted": acted,
            "given": {
                "judge": given.judge(reading, goal, carried),
                "lift": {key: (reading if key == "pad_at" else carried)[key] for key in ("pad_at", "slow", "slow_at")},
                "observation": given.observation(reading, goal, judged),
                "limiter": given.limiter(reading, numbers, judged),
                "suction": given.suction(reading, numbers, judged),
                "rays": {"distances": reading["distances"], "heights": reading["heights"]},
            },
        }
        carried = acted


def quantities(groups):
    """What the chains' tolerance is measured on (D361): every part's quantities at every tick, named by part, and
    the observation the first half gives."""
    measured = {}
    for group in groups:
        for ran in play(group):
            for name, part in PARTS.items():
                for key, value in part.quantities(ran["given"][name]).items():
                    measured.setdefault(f"{name}.{key}", []).append(value.flatten())
            measured.setdefault("observation", []).append(ran["observation"].flatten())
    return {key: torch.cat(values) for key, values in measured.items()}
