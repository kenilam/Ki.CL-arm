import json
import os
import signal

import pytest

from loop import status
from loop.folder import written
from loop.train import train
from tests.runs import given


def test_a_run_told_to_stop_saves_after_its_tick_and_exits_with_143(tmp_path, monkeypatch, capsys):
    said = status.iteration

    def told(entry):
        said(entry)
        if entry["iteration"] == 2:
            os.kill(os.getpid(), signal.SIGTERM)

    monkeypatch.setattr(status, "iteration", told)
    previous = signal.getsignal(signal.SIGTERM)
    try:
        with pytest.raises(SystemExit) as stopped:
            train(given(tmp_path, monkeypatch, "--hours", "1"))
    finally:
        signal.signal(signal.SIGTERM, previous)
    run = tmp_path / "runs" / "short"
    assert stopped.value.code == 143
    assert [one["iteration"] for one in json.loads((run / "report.json").read_text())["iterations"]] == [1, 2]
    assert [path.name for path in (run / "checkpoints").iterdir()] == ["2.pt"]
    assert not list(run.rglob("*.tmp"))
    lines = capsys.readouterr().out.splitlines()
    assert lines[-2:] == ["SIGTERM, stopping at iteration 2", lines[-1]] and lines[-1].startswith("Iteration 2 saved")


def test_a_save_cut_short_leaves_the_last_whole_file(tmp_path):
    path = tmp_path / "report.json"
    written(path, lambda at: at.write_text("whole"))

    def cut(at):
        at.write_text("half")
        raise OSError("cut")

    with pytest.raises(OSError, match="cut"):
        written(path, cut)
    assert path.read_text() == "whole"
