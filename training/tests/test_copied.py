import json

import numpy as np
import pytest
import torch

from loop import weights
from loop.networks import batch, policy_network
from loop.train import train
from tests.runs import given

SHORT = ("--hours", "0.0001")


def taught(tmp_path, monkeypatch, name, seed):
    """A copy as the rounds write one, in a folder of its own among the runs, and how to start a run from it. Its
    spread is one no run has."""
    run = given(tmp_path, monkeypatch, *SHORT, "--from", name, loop={"held": 1000})
    torch.manual_seed(seed)
    policy = policy_network(batch({"policy": torch.zeros(1, 1971)}, "cpu"), run["settings"]["loop"]).state_dict()
    policy["distribution.std_param"].fill_(9)
    (tmp_path / "runs" / name).mkdir(parents=True)
    torch.save({"policy": policy, "commit": f"of {name}"}, tmp_path / "runs" / name / "copy.pt")
    return run, policy


def test_a_run_starts_from_the_copy_it_names_with_a_spread_of_its_own(tmp_path, monkeypatch, capsys):
    run, policy = taught(tmp_path, monkeypatch, "taught", 1)
    train(run)
    root = tmp_path / "runs" / "short"
    assert "] Networks built from the copy taught\n" in capsys.readouterr().out
    copy = json.loads((root / "run.json").read_text())["copy"]
    assert (copy["name"], copy["commit"], len(copy["hash"])) == ("taught", "of taught", 64)
    # The policy is held for the whole run, so what's written is the copy as it was.
    bias = policy["mlp.0.bias"].numpy()
    np.testing.assert_array_equal(np.frombuffer((root / "policy.bin").read_bytes(), "<f4")[256 * 1971 :][:256], bias)
    assert weights.check(root)[1].shape == (32, 6)
    figures = json.loads((root / "report.json").read_text())["iterations"][-1]["figures"]
    assert figures["spread"] == pytest.approx(run["settings"]["loop"]["spread"])


def test_a_run_goes_on_only_from_the_copy_it_started_from(tmp_path, monkeypatch):
    train(taught(tmp_path, monkeypatch, "one", 1)[0])
    with pytest.raises(SystemExit, match="run short differs from how it was started: copy"):
        train(taught(tmp_path, monkeypatch, "other", 2)[0])


def test_a_copy_that_isnt_there_is_said(tmp_path, monkeypatch):
    with pytest.raises(SystemExit, match="no copy to start from at .*missing/copy.pt"):
        train(given(tmp_path, monkeypatch, *SHORT, "--from", "missing"))
