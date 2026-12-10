import { acrossBelt, alongBelt } from 'arm/grid/layout';
import { retry } from 'arm/station/jobs';
import { edges, onBuffer } from 'arm/station/placement';
import { BUFFER, type Case, type Move, stays } from 'arm/station/spec';
import { note, show, type Station } from 'arm/station/state';
import { place } from 'arm/station/world';

/** The case on the pad is down where `move` takes it: in the cell, or on a belt, which the hub carries once it has come to rest there (D178). */
const setDown = (
  station: Station,
  move: Move,
  held: Case,
  to: NonNullable<Station['job']>['to']
) => {
  if (stays(move.to)) {
    station.cases = place(
      {
        cases: { ...station.cases, [move.id]: held },
        obstacles: [],
        scratch: station.scratch,
        trial: station.trial,
      },
      move.id,
      move.at,
      move.facing
    ).cases;
  } else {
    const belt = station.layout.belts.find((one) => {
      return one.id === move.to;
    });

    station.landing.set(move.id, {
      rider: {
        id: move.id,
        own: { ...held, at: move.at, yaw: move.facing },
        belt: move.to,
        distance: belt ? alongBelt(belt, move.at) : 0,
        lateral: belt ? acrossBelt(belt, move.at) : 0,
        yaw: move.facing,
        to,
      },
      since: station.clock,
    });
  }

  // A case set aside keeps the cell it was bound for; one set down anywhere else is off the buffer and its queue (D132).
  const bound = station.aside.get(move.id) ?? to;

  if (move.to === BUFFER && bound) {
    station.aside.set(move.id, bound);
  } else {
    station.aside.delete(move.id);
    station.buffered = station.buffered.filter((one) => {
      return one !== move.id;
    });
  }

  // In the cell and off the buffer, a case is either on one of the arm's own pallets or back where it was picked up.
  const receival =
    station.outbound.findIndex((pallet) => {
      return onBuffer(edges(pallet), move);
    }) + 1;

  station.loose.delete(move.id);
  station.holding = null;
  station.touching = true;
  note(
    station,
    move.to === BUFFER
      ? 'set_down_buffer'
      : !stays(move.to)
        ? 'set_down_belt'
        : receival
          ? 'received'
          : 'returned',
    move.to === BUFFER ? 'warning' : 'confirm',
    { case: move.id, receival: receival || undefined }
  );
  // A case set down changes the cell: a case refused for want of room or a way may have one now.
  retry(station);
  show(station);
};

export { setDown };
