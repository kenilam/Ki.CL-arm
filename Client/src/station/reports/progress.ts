import type { Report } from 'arm/protocol';
import { alongBelt } from 'arm/grid/layout';
import { retry } from 'arm/station/jobs';
import { label, note, say, show, type Station, world } from 'arm/station/state';
import { place, remove } from 'arm/station/world';
import { BUFFER, stays } from 'arm/station/spec';

/** One instruction done: a pick or place moves a case in the cell. */
const progress = (
  station: Station,
  { revision, step }: Extract<Report, { type: 'progress' }>
) => {
  const job = station.job;

  if (!job || revision !== job.revision) {
    return;
  }

  const done = job.steps[step];
  const act = job.acts.find((one) => {
    return one.step === step;
  });

  // Off on a swing: the pad has left the stack's column.
  if (done?.do === 'move' && done.ease === 'swing') {
    station.touching = false;
  }

  if (!act) {
    return;
  }

  const { move } = act;

  if (act.action === 'pick') {
    const own = station.cases[move.id];

    if (own) {
      station.holding = own;
      station.cases = remove(world(station), move.id).cases;
      station.touching = true;
      note(
        station,
        `picked ${label(move.id)}`,
        move.to === BUFFER ? 'warning' : 'confirm'
      );
      show(station);
    }
  }

  if (act.action === 'place' && station.holding) {
    const held = station.holding;

    if (stays(move.to)) {
      station.cases = place(
        { cases: { ...station.cases, [move.id]: held }, obstacles: [] },
        move.id,
        move.at,
        move.facing
      ).cases;
    } else {
      const belt = station.layout.belts.find((one) => {
        return one.id === move.to;
      });

      say(station, {
        type: 'placed',
        rider: {
          id: move.id,
          own: held,
          belt: move.to,
          distance: belt ? alongBelt(belt, move.at) : 0,
          yaw: move.facing,
          to: job.to,
        },
      });
    }

    station.holding = null;
    station.touching = true;
    note(
      station,
      `set ${label(move.id)} down`,
      move.to === BUFFER ? 'warning' : 'confirm',
      move.to === BUFFER
        ? 'on the buffer'
        : stays(move.to)
          ? 'own pallet'
          : 'on the belt'
    );
    // A case set down changes the cell: a case refused for want of room or a way may have one now.
    retry(station);
    show(station);
  }
};

export { progress };
