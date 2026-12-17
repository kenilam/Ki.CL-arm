import pytest
import torch

from cases import files, suction as cases
from cases.tolerances import measure
from policy.suction import EVENTS, suction

COMMITTED = files.committed("suction")


@pytest.mark.parametrize("dtype", [torch.float32, torch.float64])
def test_the_mirror_opens_takes_and_lets_go_as_ours(dtype):
    now, event = suction(**cases.tensors([one["input"] for one in COMMITTED], dtype))
    wrong = [
        f"{at} {one['name']}"
        for at, one in enumerate(COMMITTED)
        if (bool(now[at]), EVENTS[int(event[at])]) != (one["output"]["open"], one["output"]["event"])
    ]
    assert not wrong, f"{len(wrong)} of {len(COMMITTED)} cases differ, first {wrong[:10]}"


def test_the_kept_tolerance_still_covers_float32_on_the_committed_cases():
    measured = measure(cases, [one["input"] for one in COMMITTED])
    kept = files.tolerances()["suction"]
    assert all(measured[bar] <= kept[bar] for bar in measured), f"measured {measured}, kept {kept}"
