import { goals, instructions } from 'arm/station/planner';
import { type Job, type Order, send, type Station } from 'arm/station/state';
import type { Move } from 'arm/station/spec';

/** `moves` as the arm takes them: a path, or for the policy the first move's goal, the rest planned again once it's done (D369). */
const make = (station: Station, moves: Move[]) => {
  const [move] = moves;
  const own = move && (station.holding ?? station.cases[move.id]);

  return station.policy && own
    ? {
        moves: [move],
        ...goals({ move, own, holding: station.holding !== null }),
      }
    : { moves, ...instructions(moves) };
};

/** Sends `moves` to the arm as the job for `order`, from instruction `from` on, which a goal, made from what the pad holds now, never skips to. */
const dispatch = (station: Station, order: Order, moves: Move[], from = 0) => {
  const made = make(station, moves);
  const skip = station.policy ? 0 : from;
  const job: Job = {
    ...order,
    moves: made.moves,
    steps: made.steps.slice(skip),
    acts: made.acts
      .filter(({ step }) => {
        return step >= skip;
      })
      .map((act) => {
        return { ...act, step: act.step - skip };
      }),
    owners: made.owners.slice(skip),
    skip,
    revision: 0,
    opened: new Set(),
  };

  job.revision = send(station, job.steps);
  station.job = job;
};

export { dispatch };
