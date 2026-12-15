import { SIDES } from 'arm/grid/hex';
import { own } from 'arm/grid/layout';
import { note, say, type Station } from 'arm/station/state';
import { onSlot } from 'arm/station/vision';

/**
 * No free slot for another pallet (D243). A walker on a slot left holds the
 * arm, alarm off, till a slot clears, and the log names a walker once till
 * it leaves the arm's reach; obstacles on every slot left stop it with its
 * alarm on till one moves off; with no slot left, it stops for good.
 */
const stop = (station: Station) => {
  if (station.halted) {
    return;
  }

  const left = SIDES.filter((side) => {
    return own(station.layout, side) && !station.taken.has(side);
  }).map((side) => {
    return onSlot({
      side,
      boxes: station.catalogue,
      walking: station.walkers,
    });
  });
  const walkers = [
    ...new Set(
      left.flatMap(({ walkers: on }) => {
        return on;
      })
    ),
  ];

  if (walkers.length) {
    station.halted = 'crowded';

    if (
      !walkers.every((id) => {
        return station.met.has(id);
      })
    ) {
      note(station, 'walker', 'warning', { obstacles: walkers });
    }

    walkers.forEach((id) => {
      station.met.add(id);
    });

    return;
  }

  say(station, { type: 'alarm' });

  if (!left.length) {
    station.halted = 'full';
    note(station, 'full', 'error');

    return;
  }

  station.halted = 'blocked';
  note(station, 'slot_blocked', 'error', {
    obstacles: [
      ...new Set(
        left.flatMap(({ obstacles }) => {
          return obstacles;
        })
      ),
    ],
  });
};

export { stop };
