
import pytest

from policy.set import Set
from tests import cells


def test_a_set_read_from_its_files_gives_back_each_cell_as_written(tmp_path):
    read = Set.read(cells.finished(tmp_path))
    assert len(read) == len(cells.CELLS)
    assert [read.cell(at) for at in range(len(read))] == cells.CELLS
    assert read.difficulty == [one["difficulty"] for one in cells.CELLS]
    assert (read.source, read.names, read.build) == (cells.SOURCE, cells.WHOLE["names"], "reference")


def test_a_set_whose_file_holds_other_than_its_index_says_is_refused(tmp_path):
    with pytest.raises(ValueError, match="the index says"):
        Set.read(cells.finished(tmp_path, lambda one: len(one) + 1))


def test_a_jobs_cells_are_grouped_by_step_from_its_end_the_goals_start_last():
    first, other = cells.CELLS[0], cells.CELLS[1]
    steps = [{**first, "job": {**first["job"], "step": step}} for step in (3, 1, 2)]
    made = Set(cells.SOURCE, cells.WHOLE["names"], [*steps, other])
    assert made.jobs == [[1, 2, 0], [3]]
