from loop.arguments import arguments, merged
from tests import cells


def given(tmp_path, monkeypatch, *extra, loop=None):
    """A short run on the reference set in `tmp_path`, with the `cpu` profile and `extra` arguments."""
    if not (tmp_path / "cells").exists():
        cells.finished(tmp_path / "cells" / "reference")
    for name, value in {"ARM_CELLS_FOLDER": tmp_path / "cells", "ARM_RUNS_FOLDER": tmp_path / "runs",
                        "ARM_TRAINING_COMMIT": "test"}.items():
        monkeypatch.setenv(name, str(value))
    run = arguments(["--profile", "cpu", "--run", "short", "--set", "reference", "--copies", "2", *extra])
    return {**run, "settings": merged(run["settings"], {"loop": {"stretch": 4, **(loop or {})}})}
