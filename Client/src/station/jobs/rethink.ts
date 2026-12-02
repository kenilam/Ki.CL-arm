import { plan } from 'arm/station/planner';
import { type Station, world } from 'arm/station/state';
import { over } from 'arm/station/world';
import { stays } from 'arm/station/spec';

import { after } from './after';
import { at } from './at';
import { current } from './current';
import { dispatch } from './dispatch';
import { replan } from './replan';
import { reserved } from './reserved';

/**
 * An order came in while the arm works: the moves after the one under way
 * are planned again from where it ends, so no case is set down on the one
 * asked for. The move under way carries on meanwhile, unless it's the one
 * that would bury it; then the arm holds and plans it all again.
 */
const rethink = (station: Station) => {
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

  const end = move.waypoints[move.waypoints.length - 1];
  const rest = plan(
    station.layout,
    then,
    { ...job, onto: station.outbound },
    end.target,
    {
      facing: end.facing,
      reserved: reserved(station, job.target),
      touching: true,
    }
  );

  // Refused from there: the plan under way is still clear, so it carries on.
  if ('moves' in rest) {
    dispatch(
      station,
      job,
      [...job.moves.slice(0, index + 1), ...rest.moves],
      job.skip + step
    );
  }
};

export { rethink };
