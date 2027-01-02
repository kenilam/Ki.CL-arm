import json
import re
import threading

import numpy as np
import pytest
import torch

from loop import weights
from loop.folder import SAME, Run
from loop.networks import batch
from loop.report import Report
from loop.start import start
from loop.train import stretch, train
from tests.runs import given

SHORT = ("--hours", "0.0001")


def folder(tmp_path):
    return tmp_path / "runs" / "short"


def iterations(tmp_path):
    return [one["iteration"] for one in json.loads((folder(tmp_path) / "report.json").read_text())["iterations"]]


def test_a_run_names_what_it_ran_and_goes_on_from_its_newest_checkpoint(tmp_path, monkeypatch, capsys):
    train(given(tmp_path, monkeypatch, *SHORT))
    first = iterations(tmp_path)
    capsys.readouterr()
    started = json.loads((folder(tmp_path) / "run.json").read_text())
    assert (started["set"], started["build"], started["commit"], started["profile"]) == ("reference", "reference",
                                                                                        "test", "cpu")
    assert started["overrides"] == {"copies": 2, "hours": 0.0001} and "hours" not in started["settings"]["run"]
    train(given(tmp_path, monkeypatch, "--hours", "0.0002"))
    again = iterations(tmp_path)
    assert f"] Networks resumed at iteration {first[-1]}\n" in capsys.readouterr().out
    assert again[: len(first)] == first and again == list(range(1, len(again) + 1)) and len(again) > len(first)
    saved = sorted(int(path.stem) for path in (folder(tmp_path) / "checkpoints").glob("*.pt"))
    assert saved[-1] == again[-1] and len(saved) <= 3


def test_a_run_says_each_start_phase_iteration_and_save(tmp_path, monkeypatch, capsys):
    train(given(tmp_path, monkeypatch, *SHORT))
    lines = [line for line in capsys.readouterr().out.splitlines() if re.match(r"\[|Iteration ", line)]
    assert [re.sub(r"^\[\d+\.\d s\] ", "", line) for line in lines[:4]] == [
        "Set reference read, 3 cells", "Copies built, 2", "Networks built", "First tick done"]
    assert re.fullmatch(r"Iteration 1: step \d+, turn 0, jobs \d+ ended, \d+ done, \d+ dropped, "
                        r"(progress -?\d+\.\d\d a job, score -?\d+\.\d\d a job, )?"
                        r"tests \d+ of \d+ done, \d+ passed in a row, tick \d+\.\d\d s", lines[4])
    assert re.fullmatch(rf"Iteration {iterations(tmp_path)[-1]} saved in \d+\.\d\d s", lines[-1])


def test_the_copies_that_test_play_without_noise_and_nothing_learns_from_them(tmp_path, monkeypatch):
    run = given(tmp_path, monkeypatch, "--copies", "8", loop={"spread": 0.5, "stretch": 2})
    _, copies, ppo, _ = start(run)
    seen = observations = batch(copies.observations(), "cpu")
    played, step = [], copies.step
    monkeypatch.setattr(copies, "step", lambda numbers: played.append(numbers) or step(numbers))
    stretch(ppo, copies, Report(tmp_path / "report.json"), observations, run["settings"], False, threading.Event())
    plain = ppo.actor(seen).detach()
    assert copies.practising == 7 and ppo.storage.observations.batch_size[:2] == (2, 7)
    torch.testing.assert_close(played[0][7:], plain[7:])
    assert (played[0][:7] - plain[:7]).abs().max() > 0.1


@pytest.mark.parametrize("changed", [{"extra": ("--copies", "3")}, {"loop": {"clip": 0.3}}])
def test_a_run_refuses_to_go_on_with_other_settings(tmp_path, monkeypatch, changed):
    train(given(tmp_path, monkeypatch, *SHORT))
    with pytest.raises(SystemExit, match="run short differs from how it was started: settings"):
        train(given(tmp_path, monkeypatch, *SHORT, *changed.get("extra", ()), loop=changed.get("loop")))


def test_the_weights_read_back_as_the_policy_computes_them_on_real_inputs(tmp_path, monkeypatch):
    train(given(tmp_path, monkeypatch, *SHORT))
    layers = json.loads((folder(tmp_path) / "policy.json").read_text())["layers"]
    assert [(one["shape"], one["activation"]) for one in layers] == [([256, 1971], "elu"), ([256, 256], "elu"),
                                                                     ([6, 256], None)]
    inputs, outputs = weights.check(folder(tmp_path))
    assert inputs.shape == (32, 1971) and np.abs(inputs).sum(axis=1).min() > 0
    np.testing.assert_allclose(weights.forward(folder(tmp_path), inputs), outputs, rtol=1e-5, atol=1e-6)
    tolerance = json.loads((folder(tmp_path) / "policy.json").read_text())["tolerance"]
    assert 0 < tolerance < 1e-3
    assert np.abs(weights.forward(folder(tmp_path), inputs.astype(np.float64)) - outputs).max() < tolerance


def test_a_checkpoint_saved_on_the_gpu_loads_on_any_machine(tmp_path, monkeypatch):
    run = Run(tmp_path / "run", {key: key for key in SAME}, 3)
    with monkeypatch.context() as gpu:
        gpu.setattr(torch.serialization, "location_tag", lambda storage: "cuda:0")
        run.save(1, {"weights": torch.ones(2), "torch": torch.get_rng_state()})
    saved = run.newest()
    torch.set_rng_state(saved["torch"])
    assert saved["weights"].tolist() == [1, 1]
