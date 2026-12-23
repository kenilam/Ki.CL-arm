import numpy as np
import torch

from environment.levels import Levels
from loop.report import Report


def out(scores, ended, verdicts, reasons):
    return {"score": {"progress": torch.tensor(scores)},
            "ended": {"copies": np.array(ended), "levels": np.array([1] * len(ended)), "steps": np.array([1] * len(ended)),
                      "verdicts": np.array(verdicts), "reasons": np.array(reasons)}}


def test_a_job_is_scored_over_all_its_ticks_and_counted_in_the_iteration_it_ended(tmp_path):
    report, levels = Report(tmp_path / "report.json"), Levels([1, 1], [1, 1], {"window": 4, "bar": 1, "newest": 0.5, "first": 1}, None)
    report.tick(out([1.0, 2.0], [], [], []))
    report.close(1, levels, {"physics": 2.0}, {}, {})
    report.tick(out([3.0, 4.0], [0], [1], [0]))
    report.tick(out([5.0, 6.0], [1], [2], [3]))
    report.close(2, levels, {"physics": 4.0}, {}, {})
    report.write()
    first, second = Report(tmp_path / "report.json").iterations
    assert (first["jobs"], first["tick"], second["tick"]) == ({}, {"physics": 2.0}, {"physics": 2.0})
    assert second["jobs"] == {"1": {"done": 1, "ended": 2}} and second["reasons"] == {"missed": 1}
    assert (second["step"], second["steps"]) == (1, {"1": {"done": 1, "ended": 2}})
    assert second["score"] == {"progress": ((1 + 3) + (2 + 4 + 6)) / 2}
