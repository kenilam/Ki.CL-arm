from loop import status


def entry(jobs, reasons):
    return {"iteration": 7, "step": 3, "turn": 0, "jobs": jobs, "reasons": reasons,
            "score": {"progress": 0.5, "failed": -2.0}, "tick": {"physics": 0.25},
            "tests": {"done": 3, "ended": 5, "row": 2}}


def test_an_iterations_line_gives_its_jobs_and_their_means_and_no_mean_when_none_ended(capsys):
    status.iteration(entry({"1": {"done": 1, "ended": 4}}, {"dropped": 2, "touch": 1}))
    status.iteration(entry({}, {}))
    assert capsys.readouterr().out.splitlines() == [
        "Iteration 7: step 3, turn 0, jobs 4 ended, 1 done, 2 dropped, progress 0.50 a job, "
        "score -1.50 a job, tests 3 of 5 done, 2 passed in a row, tick 0.25 s",
        "Iteration 7: step 3, turn 0, jobs 0 ended, 0 done, 0 dropped, tests 3 of 5 done, "
        "2 passed in a row, tick 0.25 s",
    ]
