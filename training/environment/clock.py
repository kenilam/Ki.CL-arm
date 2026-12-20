import time


class Clock:
    """Where a run's time goes (D346): each mark adds the seconds since the one before to its part's total."""

    def __init__(self):
        self.times, self.at = {}, time.perf_counter()

    def mark(self, part):
        now = time.perf_counter()
        self.times[part], self.at = self.times.get(part, 0.0) + now - self.at, now

    def read(self):
        """Each part's seconds since the last read."""
        times, self.times = self.times, {}
        return times
