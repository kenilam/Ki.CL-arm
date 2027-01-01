import { plan } from 'arm/station/planner';
import { restart, type Job, type Station, world } from 'arm/station/state';
import { over } from 'arm/station/world';
import { stays } from 'arm/station/spec';

import { after } from './after';
import { at } from './at';
import { current } from './current';
import { dispatch } from './dispatch';
import { replan } from './replan';
import { reserved } from './reserved';
import { think } from './think';

/** Plans the moves after move `index` again from where it ends, and puts them in place of the old ones while the arm is still on it. */
function* again(station: Station, job: Job, index: number) {
  const move = job.moves[index];
  const own = station.holding ?? station.cases[move.id];

  if (!own) {
    return;
  }

  const end = move.waypoints[move.waypoints.length - 1];
  const rest = yield* plan(
    station.layout,
    after(world(station), move, own),
    { ...job, onto: station.outbound },
    end.target,
    {
      facing: end.facing,
      reserved: reserved(station, job.target),
      touching: true,
    }
  );
  const step = current(station);

  if (station.job !== job || step === undefined) {
    return;
  }

  // The arm went on past that move while this was worked out: plan from the one it's on now.
  if (at(station).move !== index) {
    rethink(station);

    return;
  }

  // Refused from there: the plan under way is still clear, so it carries on.
  if ('moves' in rest) {
    dispatch(
      station,
      job,
      [...job.moves.slice(0, index + 1), ...rest.moves],
      job.skip + step
    );
  }
}

/**
 * An order came in while the arm works: the moves after the one under way
 * are planned again from where it ends, so no case is set down on the one
 * asked for. The move under way carries on meanwhile, unless it's the one
 * that would bury it; then the arm holds and plans it all again.
 */
const rethink = (station: Station) => {
  // The whole job is being planned again already: from the queue as it is now.
  if (station.planning?.kind === 'job') {
    restart(station);

    return;
  }

  const job = station.job;
  const step = current(station);

  if (!job || step === undefined) {
    return;
  }

  const { move: index } = at(station);
  const move = job.moves[index];

  if (!move || move.id === job.target) {
    return;
  }

  const own = station.holding ?? station.cases[move.id];

  if (!own) {
    return;
  }

  const then = after(world(station), move, own);

  if (
    stays(move.to) &&
    station.queue.some(({ target }) => {
      return over(then, target).some((above) => {
        return above.id === move.id;
      });
    })
  ) {
    return replan(station);
  }

  // The policy's job is only the move under way; the rest is planned once it's done (D369).
  if (station.policy) {
    return;
  }

  think({
    station,
    by: 'rethink',
    begin: () => {
      return station.job === job && at(station).move === index
        ? again(station, job, index)
        : null;
    },
  });
};

export { rethink };
