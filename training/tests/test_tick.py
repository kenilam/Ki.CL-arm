import pytest
import torch

from cases import files, tick as cases
from cases.tolerances import measure
from policy.judge import REASONS, VERDICTS
from policy.suction import EVENTS

COMMITTED = files.committed("tick")


def point(value):
    return [value[axis] for axis in "xyz"] if value else [0, 0, 0]


def gaps(ran, at, ours):
    judged, acted = ours["before"]["carried"]["judged"], ours["after"]["carried"]
    pairs = {
        "observation": (ran["observation"][at], ours["before"]["observation"]),
        "judge.seconds": (ran["judged"]["seconds"][at], judged["seconds"]),
        "judge.best": (ran["judged"]["best"][at], judged["best"] or 0),
        "judge.since": (ran["judged"]["since"][at], judged["since"]),
        "judge.picked": (ran["judged"]["picked_at"][at], point(judged["picked"])),
        "limiter.target": (ran["acted"]["target"][at], acted["target"]),
        "limiter.change": (ran["acted"]["change"][at], acted["change"]),
        "suction.vacuum": (ran["acted"]["vacuum"][at], acted["vacuum"]),
    }
    return {
        key: float((mine.double() - torch.tensor(theirs, dtype=torch.float64)).abs().max())
        for key, (mine, theirs) in pairs.items()
    }


def differs(ran, at, ours, kept):
    before, after = ours["before"], ours["after"]
    return (
        (VERDICTS[int(ran["verdict"][at])], REASONS[int(ran["reason"][at])]) != (before["verdict"], before["reason"])
        or bool(ran["cut"][at]) != after["cut"]
        or bool(ran["acted"]["open"][at]) != after["carried"]["open"]
        or EVENTS[int(ran["acted"]["event"][at])] != after["carried"]["event"]
        or any(gap > kept[key] for key, gap in gaps(ran, at, ours).items())
    )


@pytest.mark.parametrize("dtype", [torch.float32, torch.float64])
def test_the_halves_run_each_chain_tick_after_tick_as_ours(dtype):
    kept = files.tolerances()["tick"]
    wrong = [
        f"{COMMITTED[chain]['name']} {chain} tick {tick}"
        for group in cases.tensors([one["input"] for one in COMMITTED], dtype)
        for tick, ran in enumerate(cases.play(group))
        for at, chain in enumerate(group["at"])
        if differs(ran, at, COMMITTED[chain]["output"][tick], kept)
    ]
    assert not wrong, f"{len(wrong)} ticks differ, first {wrong[:10]}"


def test_the_kept_tolerance_still_covers_float32_on_the_committed_chains():
    measured = measure(cases, [one["input"] for one in COMMITTED])
    kept = files.tolerances()["tick"]
    assert all(measured[key] <= kept[key] for key in measured), f"measured {measured}, kept {kept}"
