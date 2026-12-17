import pytest
import torch

from cases import files, observation, rays
from cases.tolerances import measure
from policy.observation import observe, rays as divide

PARTS = {"observation": (observation, observe), "rays": (rays, divide)}


@pytest.mark.parametrize("name", PARTS)
@pytest.mark.parametrize("dtype", [torch.float32, torch.float64])
def test_the_mirror_reads_each_world_as_ours(name, dtype):
    cases, mirror = PARTS[name]
    committed = files.committed(name)
    numbers = mirror(**cases.tensors([one["input"] for one in committed], dtype))
    ours = torch.tensor([one["output"] for one in committed], dtype=torch.float64)
    gaps = (numbers.double() - ours).abs().amax(-1)
    kept = files.tolerances()[name]["numbers"]
    wrong = [f"{at} {one['name']} {float(gaps[at]):.2e}" for at, one in enumerate(committed) if gaps[at] > kept]
    assert not wrong, f"{len(wrong)} of {len(committed)} cases differ, first {wrong[:10]}"


@pytest.mark.parametrize("name", PARTS)
def test_the_kept_tolerance_still_covers_float32_on_the_committed_cases(name):
    cases, _ = PARTS[name]
    measured = measure(cases, [one["input"] for one in files.committed(name)])
    kept = files.tolerances()[name]
    assert all(measured[key] <= kept[key] for key in measured), f"measured {measured}, kept {kept}"
