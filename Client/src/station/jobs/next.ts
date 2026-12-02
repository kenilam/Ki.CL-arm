import { label, note, type Station } from 'arm/station/state';
import { BUFFER } from 'arm/station/spec';

import { dispatch } from './dispatch';
import { full } from './full';
import { refuse } from './refuse';
import { request } from './request';
import { spread } from './spread';
import { stop } from './stop';
import { where } from './where';

/** Plans the next order; the arm waits till it's told. */
const next = (station: Station) => {
  if (station.job || station.halted || !station.telemetry) {
    return;
  }

  const order = station.queue.shift();

  if (!order || !station.cases[order.target]) {
    return;
  }

  const found = request(station, order);

  // Its pallets here are full: a pallet goes on the next free slot and it goes again, or there's none and it stops.
  if (
    'refused' in found &&
    full(found.refused) &&
    order.belt === null &&
    found.refused.id === order.target
  ) {
    station.queue.unshift(order);

    if (!spread(station)) {
      stop(station);
    }

    return;
  }

  if (
    'refused' in found &&
    found.refused.reason === 'room' &&
    station.stalled < station.queue.length
  ) {
    // Others queued may make room, the belt taking cases off the buffer: this one waits its turn again.
    station.stalled += 1;
    station.queue.push(order);

    if (!station.waiting.has(order.target)) {
      station.waiting.add(order.target);
      note(station, `${label(order.target)} waits`, 'info', 'no room');
    }
  } else if ('refused' in found) {
    station.waiting.delete(order.target);
    refuse(station, order, found.refused);
  } else {
    station.stalled = 0;
    station.waiting.delete(order.target);
    found.moves.forEach(({ id, to }) => {
      return note(
        station,
        `${label(id)}`,
        to === BUFFER ? 'warning' : 'confirm',
        where(to)
      );
    });
    dispatch(station, order, found.moves);
  }
};

export { next };
