import time

STARTED = time.monotonic()


def say(line):
    """A status line on stdout (D379), flushed at once, since Python holds stdout back when it isn't a terminal."""
    print(line, flush=True)


def phase(line):
    say(f"[{time.monotonic() - STARTED:.1f} s] {line}")


def iteration(entry):
    jobs = entry["jobs"].values()
    ended, done = sum(one["ended"] for one in jobs), sum(one["done"] for one in jobs)
    score = entry["score"]
    mean = f"progress {score['progress']:.2f} a job, score {sum(score.values()):.2f} a job, " if ended else ""
    say(f"Iteration {entry['iteration']}: step {entry['step']}, turn {entry['turn']}, "
        f"jobs {ended} ended, {done} done, {entry['reasons'].get('dropped', 0)} dropped, {mean}"
        f"tests {entry['tests']['done']} of {entry['tests']['ended']} done, {entry['tests']['row']} passed in a row, "
        f"tick {sum(entry['tick'].values()):.2f} s")
