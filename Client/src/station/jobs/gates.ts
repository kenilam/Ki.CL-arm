import { alongBelt } from 'arm/grid/layout';
import { LOOKOUT, ROOM } from 'arm/station/constants';
import { type Station } from 'arm/station/state';

import { current } from './current';
import { retreat } from './retreat';
import { traffic } from './traffic';

/**
 * Minds the belt while the arm sets a case on it. At the gate above the
 * belt, the arm waits until nothing is under the drop or coming up to it
 * in the time it takes to come down and let go. On its way down, a case
 * that comes along anyway sends it back up to wait again.
 */
const gates = (station: Station) => {
  const job = station.job;
  const step = current(station);

  if (!job || step === undefined) {
    return;
  }

  const waiting = job.steps[step];
  const gate = job.acts.find((one) => {
    return (
      one.action === 'gate' &&
      one.step <= step &&
      job.owners[one.step].move === job.owners[step]?.move
    );
  });
  const place =
    gate &&
    job.acts.find((one) => {
      return (
        one.action === 'place' &&
        job.owners[one.step].move === job.owners[gate.step].move
      );
    });

  if (!gate || !place || place.step < step) {
    return;
  }

  const line = station.layout.belts.find((one) => {
    return one.id === gate.move.to;
  });
  const drop = line ? alongBelt(line, gate.move.at) : 0;

  if (waiting?.do === 'gate') {
    if (
      !job.opened.has(waiting.id) &&
      !traffic(station, gate.move.to, drop, LOOKOUT, gate.move.id)
    ) {
      job.opened.add(waiting.id);
      station.link.send({ type: 'open', arm: station.id, gate: waiting.id });
    }

    return;
  }

  // On the way down, and not yet letting go: a case coming under sends it back up.
  if (
    step < place.step &&
    traffic(station, gate.move.to, drop, ROOM, gate.move.id)
  ) {
    retreat(station, job, gate.step);
  }
};

export { gates };
