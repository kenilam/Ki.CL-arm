import { LOOSE } from 'arm/station/spec';
import { note, type Order, type Station } from 'arm/station/state';

import { dispatch } from './dispatch';
import { full } from './full';
import { refuse } from './refuse';
import { request } from './request';
import { spread } from './spread';
import { stop } from './stop';
import { think } from './think';
import { toBuffer } from './to-buffer';

/** Works out the plan for `order`, then takes it off the queue and acts on it, unless it's no longer next. */
function* plan(station: Station, order: Order) {
  const found = yield* request(station, order);

  if (station.queue[0] !== order) {
    return;
  }

  // Its pallets here are full: a pallet goes on the next free slot and it goes again, or there's none and it stops.
  if (
    'refused' in found &&
    full(found.refused) &&
    order.belt === null &&
    !toBuffer(station, order) &&
    found.refused.id === order.target
  ) {
    if (!spread(station)) {
      stop(station);
    }

    return;
  }

  station.queue.shift();

  if (
    'refused' in found &&
    order.of === LOOSE &&
    found.refused.reason === 'reach' &&
    found.refused.id === order.target
  ) {
    if (!station.noted.has(order.target)) {
      station.noted.add(order.target);
      note(station, 'unreachable', 'warning', { case: order.target });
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
      note(station, 'waits', 'info', { case: order.target });
    }
  } else if ('refused' in found) {
    station.waiting.delete(order.target);
    refuse(station, order, found.refused);
  } else {
    station.stalled = 0;
    station.waiting.delete(order.target);
    dispatch(station, order, found.moves);
  }
}

/** Starts planning the next order, which stays first in the queue meanwhile; the arm waits till it's told. */
const next = (station: Station) => {
  if (station.job || station.planning || station.halted || !station.telemetry) {
    return;
  }

  const order = station.queue[0];

  if (!order) {
    return;
  }

  // The arm can't pick a case propped on an edge, which the log has said (D178).
  if (!station.cases[order.target] || station.cases[order.target].propped) {
    station.queue.shift();

    return;
  }

  think({
    station,
    by: 'next',
    begin: () => {
      return station.queue[0] === order && station.cases[order.target]
        ? plan(station, order)
        : null;
    },
  });
};

export { next };
