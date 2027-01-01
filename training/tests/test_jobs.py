import numpy as np
import torch

from policy import load
from tests import cells
from tests.environment import built


def test_a_job_knows_the_obstacles_its_plan_knew_of_and_its_goals_case_by_its_name_in_the_stock():
    copies = built([0, 1])
    jobs, known = copies.jobs, copies.goal["known"]
    for copy, cell in enumerate(cells.CELLS[at] for at in (0, 1)):
        named = {jobs.labels[copy].get(name) for name, one in zip(jobs.sensed, known[copy].tolist()) if one}
        assert named == set(cell["goal"]["known"]) and len(known[copy]) == len(jobs.sensed)
        goal = cell["goal"]["case"]
        assert (jobs.aims[copy], jobs.vacuum[copy]) == (goal, cell["arm"]["vacuum"])
        assert jobs.goals[copy] is None if goal is None else jobs.labels[copy][load.same(jobs.goals[copy])] == goal


def test_a_jobs_released_case_rests_for_the_first_time_once_and_again_in_the_copys_next_job():
    copies = built([0, 2])
    now = torch.tensor([True, False])
    assert copies.jobs.rests(now).tolist() == [True, False]
    assert copies.jobs.rests(torch.tensor([True, True])).tolist() == [False, True]
    copies.take(np.array([0]))
    assert copies.jobs.rests(now).tolist() == [True, False]
