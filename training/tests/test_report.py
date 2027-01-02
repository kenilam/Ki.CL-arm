import numpy as np
import torch

from environment.ladder import Ladder
from loop.report import Report
from policy.judge import REASONS


SETTINGS = {"first": 1, "newest": 0.5, "unseen": 0, "test": 4, "bar": 1, "row": 1}


def ladder():
    return Ladder([1, 1], [2, 2], ["a", "a"], SETTINGS, None)


def out(scores, ended, verdicts, reasons, steps=(), levels=(), tests=()):
    return {"score": {"progress": torch.tensor(scores)},
            "ended": {"copies": np.array(ended), "levels": np.array(levels or [1] * len(ended)),
                      "tests": np.array(tests or [False] * len(ended), bool),
                      "steps": np.array(steps or [1] * len(ended)),
                      "verdicts": np.array(verdicts), "reasons": np.array(reasons),
                      "delays": np.array([True] + [False] * (len(ended) - 1))[: len(ended)]}}


def test_a_job_is_scored_over_all_its_ticks_and_counted_in_the_iteration_it_ended(tmp_path):
    report = Report(tmp_path / "report.json")
    report.tick(out([1.0, 2.0], [], [], []))
    report.close(1, ladder(), {"physics": 2.0}, {}, {})
    report.tick(out([3.0, 4.0], [0], [1], [0]))
    report.tick(out([5.0, 6.0], [1], [2], [3]))
    report.close(2, ladder(), {"physics": 4.0}, {}, {})
    report.write()
    first, second = Report(tmp_path / "report.json").iterations
    assert (first["jobs"], first["tick"], second["tick"]) == ({}, {"physics": 2.0}, {"physics": 2.0})
    assert second["jobs"] == {"1": {"done": 1, "ended": 2}} and second["reasons"] == {"missed": 1}
    assert (second["step"], second["steps"]) == (1, {"1": {"done": 1, "ended": 2, "reasons": {"missed": 1}}})
    assert second["score"] == {"progress": ((1 + 3) + (2 + 4 + 6)) / 2}


def test_jobs_are_split_by_step_and_at_the_newest_step_by_level(tmp_path):
    report = Report(tmp_path / "report.json")
    report.tick(out([0.0] * 3, [0, 1, 2], [2, 2, 1], [3, 1, 0], [1, 2, 1], [1, 2, 3]))
    report.close(1, ladder(), {"physics": 1.0}, {}, {})
    one = report.iterations[0]
    assert one["steps"] == {"1": {"done": 1, "ended": 2, "reasons": {REASONS[3]: 1}},
                            "2": {"done": 0, "ended": 1, "reasons": {REASONS[1]: 1}}}
    assert one["newest"] == {"1": {"done": 0, "ended": 1}, "3": {"done": 1, "ended": 1}}
    assert one["delayed"] == {"done": 0, "ended": 1}


def test_tests_are_counted_by_themselves(tmp_path):
    report = Report(tmp_path / "report.json")
    report.tick(out([2.0, 3.0, 5.0], [0, 1, 2], [1, 1, 2], [0, 0, 3], tests=[False, True, True]))
    report.tick(out([1.0, 1.0, 1.0], [1], [1], [0], tests=[False]))
    report.close(1, ladder(), {"physics": 1.0}, {}, {})
    one = report.iterations[0]
    assert one["tests"] == {"done": 1, "ended": 2, "row": 0}
    assert one["jobs"] == {"1": {"done": 2, "ended": 2}} and one["reasons"] == {}
    assert one["score"] == {"progress": (2 + 1) / 2}
