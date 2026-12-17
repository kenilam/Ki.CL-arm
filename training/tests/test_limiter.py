import pytest
import torch

from cases import files, limiter as cases
from cases.tolerances import measure
from policy.limiter import limit

COMMITTED = files.committed("limiter")


@pytest.mark.parametrize("dtype", [torch.float32, torch.float64])
def test_the_mirror_limits_each_step_as_ours(dtype):
    target, change, cut = limit(**cases.tensors([one["input"] for one in COMMITTED], dtype))
    kept = files.tolerances()["limiter"]
    ours = {
        key: torch.tensor([one["output"][key] for one in COMMITTED], dtype=torch.float64) for key in ("target", "change")
    }
    wrong = [
        f"{at} {one['name']}"
        for at, one in enumerate(COMMITTED)
        if bool(cut[at]) != one["output"]["cut"]
        or (target[at].double() - ours["target"][at]).abs().max() > kept["target"]
        or (change[at].double() - ours["change"][at]).abs().max() > kept["change"]
    ]
    assert not wrong, f"{len(wrong)} of {len(COMMITTED)} cases differ, first {wrong[:10]}"


def test_the_kept_tolerance_still_covers_float32_on_the_committed_cases():
    measured = measure(cases, [one["input"] for one in COMMITTED])
    kept = files.tolerances()["limiter"]
    assert all(measured[key] <= kept[key] for key in measured), f"measured {measured}, kept {kept}"
