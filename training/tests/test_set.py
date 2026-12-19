import gzip
import json

import pytest

from policy.set import Set
from tests import cells


def written(folder, counted):
    (folder / "cells").mkdir()
    halves = [cells.CELLS[:2], cells.CELLS[2:]]
    for task, one in enumerate(halves):
        with gzip.open(folder / "cells" / f"{task}.json.gz", "wt") as file:
            json.dump(one, file)
    files = [{"file": f"cells/{task}.json.gz", "cells": counted(one)} for task, one in enumerate(halves)]
    (folder / "index.json").write_text(json.dumps({"names": cells.WHOLE["names"], "files": files}))
    (folder / "scene.xml").write_text(cells.SOURCE)
    return folder


def test_a_set_read_from_its_files_gives_back_each_cell_as_written(tmp_path):
    read = Set.read(written(tmp_path, len))
    assert len(read) == len(cells.CELLS)
    assert [read.cell(at) for at in range(len(read))] == cells.CELLS
    assert read.difficulty == [one["difficulty"] for one in cells.CELLS]
    assert (read.source, read.names) == (cells.SOURCE, cells.WHOLE["names"])


def test_a_set_whose_file_holds_other_than_its_index_says_is_refused(tmp_path):
    with pytest.raises(ValueError, match="the index says"):
        Set.read(written(tmp_path, lambda one: len(one) + 1))
