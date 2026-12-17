import pytest
import torch

from cases import files, judge as cases
from cases.tolerances import measure
from policy.judge import REASONS, VERDICTS, judge

COMMITTED = files.committed("judge")
CARRIED = ("seconds", "best", "since", "picked")


def ours(output):
    judged = output["judged"]
    return {
        "seconds": judged["seconds"],
        "best": judged["best"] if judged["best"] is not None else 0,
        "since": judged["since"],
        "picked": [judged["picked"][axis] for axis in "xyz"] if judged["picked"] else [0, 0, 0],
    }


@pytest.mark.parametrize("dtype", [torch.float32, torch.float64])
def test_the_mirror_judges_each_job_as_ours(dtype):
    given = cases.tensors([one["input"] for one in COMMITTED], dtype)
    verdict, reason, _ = judge(**given)
    carried = cases.quantities(given)
    kept = files.tolerances()["judge"]
    wrong = [
        f"{at} {one['name']}"
        for at, one in enumerate(COMMITTED)
        if (VERDICTS[int(verdict[at])], REASONS[int(reason[at])]) != (one["output"]["verdict"], one["output"]["reason"])
        or any(
            (carried[key][at].double() - torch.tensor(ours(one["output"])[key], dtype=torch.float64)).abs().max()
            > kept[key]
            for key in CARRIED
        )
    ]
    assert not wrong, f"{len(wrong)} of {len(COMMITTED)} cases differ, first {wrong[:10]}"


def test_the_kept_tolerance_still_covers_float32_on_the_committed_cases():
    measured = measure(cases, [one["input"] for one in COMMITTED])
    kept = files.tolerances()["judge"]
    assert all(measured[key] <= kept[key] for key in measured), f"measured {measured}, kept {kept}"
