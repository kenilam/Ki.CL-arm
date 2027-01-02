class Bar:
    """How the tests of the ladder's newest step go (D486): every `test` jobs that end are one test, which passes with
    `bar` of them done, and the step is learned once `row` tests pass in a row, so one lucky test can't carry it."""

    def __init__(self, settings):
        self.settings, self.jobs, self.row = settings, [], 0

    def count(self, done):
        for one in done:
            self.jobs.append(bool(one))
            if len(self.jobs) == self.settings["test"]:
                self.row = self.row + 1 if sum(self.jobs) >= self.settings["bar"] * len(self.jobs) else 0
                self.jobs = []
            if self.passed():
                return

    def passed(self):
        return self.row >= self.settings["row"]

    def state(self):
        return {"jobs": self.jobs, "row": self.row}

    def load(self, state):
        self.jobs, self.row = list(state["jobs"]), state["row"]
