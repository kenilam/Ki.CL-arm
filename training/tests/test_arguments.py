import pytest

from environment.settings import SETTINGS
from loop.arguments import arguments, merged


def test_a_profile_changes_its_own_values_and_an_execute_only_the_copies_hours_and_seed():
    run = arguments(["--profile", "cpu", "--run", "a", "--set", "first", "--hours", "2"])
    settings = run["settings"]
    assert settings["run"] == {**SETTINGS["run"], "copies": 8, "hours": 2.0, "device": "cpu"}
    assert settings["ladder"] == {**SETTINGS["ladder"], "bar": 0, "test": 2, "row": 1}
    assert settings["delay"] == {**SETTINGS["delay"], "rise": 0.5} and settings["score"] == SETTINGS["score"]
    assert arguments(["--run", "a", "--set", "first", "--seed", "3"])["settings"]["run"]["seed"] == 3
    assert run["overrides"] == {"hours": 2.0} and arguments(["--run", "a", "--set", "first"])["settings"] == SETTINGS


def test_a_setting_the_defaults_dont_have_fails():
    with pytest.raises(KeyError, match="no setting barr"):
        merged(SETTINGS, {"ladder": {"barr": 0}})
    with pytest.raises(SystemExit):
        arguments(["--run", "a", "--set", "first", "--bar", "0"])


@pytest.mark.parametrize("name", ["l4-third.", "L4-third", "l4 third", "-third", "../third"])
def test_a_run_whose_name_wouldnt_do_for_its_folder_is_refused(name, capsys):
    with pytest.raises(SystemExit):
        arguments([f"--run={name}", "--set", "first"])
    assert "isn't a run's name" in capsys.readouterr().err
