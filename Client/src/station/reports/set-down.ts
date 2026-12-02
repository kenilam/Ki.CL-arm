import { alongBelt } from 'arm/grid/layout';
import { retry } from 'arm/station/jobs';
import { BUFFER, type Case, type Move, stays } from 'arm/station/spec';
import { label, note, say, show, type Station } from 'arm/station/state';
import { place } from 'arm/station/world';

/** The case on the pad is down where `move` takes it: in the cell, or on a belt for the hub to carry. */
const setDown = (
  station: Station,
  move: Move,
  held: Case,
  to: NonNullable<Station['job']>['to']
) => {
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
        to,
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
};

export { setDown };
