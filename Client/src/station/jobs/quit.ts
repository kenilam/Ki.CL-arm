import type { Station } from 'arm/station/state';

import { at } from './at';
import { cancel } from './cancel';
import { current } from './current';
import { dispatch } from './dispatch';
import { putBack } from './put-back';

/**
 * The job whose case was taken off the queue ends where the arm is (D130).
 * Stopped anywhere but on a swing, the pad is among the piles, so what it
 * does next starts by rising. An empty hand stops there. A case in hand
 * closer to where its move sets it down than to where it was picked up is
 * set down there, and the job ends with that move; otherwise, or as far from
 * both, it goes back where it was picked up.
 */
const quit = (station: Station) => {
  const { holding, job, telemetry } = station;
  const step = current(station);
  const doing = step === undefined ? undefined : job?.steps[step];

  station.touching ||= doing?.do !== 'move' || doing.ease !== 'swing';

  if (!holding || !job || !telemetry) {
    return cancel(station);
  }

  const { move: index } = at(station);
  const move = job.moves[index];
  const middle = {
    ...telemetry.pad.at,
    y: telemetry.pad.at.y - holding.size[1] / 2,
  };
  const away = (point: typeof middle) => {
    return Math.hypot(
      point.x - middle.x,
      point.y - middle.y,
      point.z - middle.z
    );
  };

  if (step === undefined || move?.id !== holding.id) {
    return putBack(station);
  }

  return away(move.at) < away(move.from)
    ? dispatch(station, job, job.moves.slice(0, index + 1), job.skip + step)
    : putBack(station);
};

export { quit };
