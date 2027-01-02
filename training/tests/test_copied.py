import json

import numpy as np
import pytest
import torch

from loop import copied, weights
from loop.networks import batch, networks, policy_network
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
    assert "] Networks built from taught's copy.pt\n" in capsys.readouterr().out
    copy = json.loads((root / "run.json").read_text())["copy"]
    assert (copy["name"], copy["commit"], len(copy["hash"])) == ("taught", "of taught", 64)
    # The policy is held for the whole run, so what's written is the copy as it was.
    bias = policy["mlp.0.bias"].numpy()
    np.testing.assert_array_equal(np.frombuffer((root / "policy.bin").read_bytes(), "<f4")[256 * 1971 :][:256], bias)
    assert weights.check(root)[1].shape == (32, 6)
    figures = json.loads((root / "report.json").read_text())["iterations"][-1]["figures"]
    assert figures["spread"] == pytest.approx(run["settings"]["loop"]["spread"])


def test_a_run_starts_from_another_runs_newest_policy_and_its_own_spread_and_ladder(tmp_path, monkeypatch, capsys):
    train(taught(tmp_path, monkeypatch, "taught", 1)[0])
    first = tmp_path / "runs" / "short"
    first.rename(tmp_path / "runs" / "learned")
    kept = tmp_path / "runs" / "learned" / "checkpoints"
    newest = max(kept.iterdir(), key=lambda path: int(path.stem))
    state = torch.load(newest, weights_only=False)
    state["actor_state_dict"]["distribution.std_param"].fill_(9)
    state["ladder"]["step"] = 7
    torch.save(state, newest)
    torch.save({**state, "actor_state_dict": None}, kept / "0.pt")
    run = given(tmp_path, monkeypatch, *SHORT, "--from", "learned", loop={"held": 1000})
    train(run)
    assert f"] Networks built from learned's {newest.name}\n" in capsys.readouterr().out
    copy = json.loads((first / "run.json").read_text())["copy"]
    assert (copy["name"], copy["file"]) == ("learned", newest.name)
    bias = state["actor_state_dict"]["mlp.0.bias"].numpy()
    np.testing.assert_array_equal(np.frombuffer((first / "policy.bin").read_bytes(), "<f4")[256 * 1971 :][:256], bias)
    began = json.loads((first / "report.json").read_text())["iterations"][0]
    assert (began["iteration"], began["step"]) == (1, run["settings"]["ladder"]["first"])
    assert began["figures"]["spread"] == pytest.approx(run["settings"]["loop"]["spread"])


def test_from_a_run_the_judging_network_goes_on_as_it_was_at_the_new_runs_rates(tmp_path, monkeypatch):
    run = taught(tmp_path, monkeypatch, "taught", 1)[0]
    train(run)
    saved = copied.read("short")[1]
    loop = {**run["settings"]["loop"], "rates": {"policy": 1e-7, "critic": 1e-4}}
    sizes = {"policy": "actor_state_dict", "critic": "critic_state_dict"}
    fresh = {name: torch.zeros(1, saved[key]["mlp.0.weight"].shape[1]) for name, key in sizes.items()}
    ppo = networks(batch(fresh, "cpu"), 1, loop, "cpu")
    copied.load(ppo, saved)
    for key, value in ppo.critic.state_dict().items():
        torch.testing.assert_close(value, saved["critic_state_dict"][key], rtol=0, atol=0)
    policy, judging = ppo.optimizer.param_groups
    assert (policy["lr"], judging["lr"]) == (1e-7, 1e-4)
    assert not any(parameter in ppo.optimizer.state for parameter in policy["params"])
    learned = saved["optimizer_state_dict"]
    for parameter, at in zip(judging["params"], learned["param_groups"][1]["params"], strict=True):
        torch.testing.assert_close(ppo.optimizer.state[parameter]["exp_avg"], learned["state"][at]["exp_avg"], rtol=0, atol=0)


def test_a_run_goes_on_only_from_the_copy_it_started_from(tmp_path, monkeypatch):
    train(taught(tmp_path, monkeypatch, "one", 1)[0])
    with pytest.raises(SystemExit, match="run short differs from how it was started: copy"):
        train(taught(tmp_path, monkeypatch, "other", 2)[0])


def test_a_copy_that_isnt_there_is_said(tmp_path, monkeypatch):
    with pytest.raises(SystemExit, match="no copy or checkpoint to start from in .*missing"):
        train(given(tmp_path, monkeypatch, *SHORT, "--from", "missing"))
