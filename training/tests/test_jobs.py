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
