import * as hex from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';
import * as physics from 'arm/physics';
import type { Placement } from 'arm/protocol';
import * as loose from 'arm/station/loose';
import { edges, onBuffer } from 'arm/station/placement';
import { type Case, LOOSE } from 'arm/station/spec';
import { show, type Station } from 'arm/station/state';

/** How far a case's underside may be from a belt's top for it to lie on the belt, in metres. */
const ON = 0.05;

/**
 * A rebuild stands every case where the record has it, so the record takes
 * where each case came to rest, or a rebuild would nudge it (D178). A case
 * within 1 cm and 2° of its record is always still over its pallet, so that
 * tolerance needs no check of its own.
 */
const rested = (station: Station, moved: Placement[]) => {
  const now = new Set(
    moved.map(({ id }) => {
      return id;
    })
  );
  const buffer = station.layout.buffer && edges(station.layout.buffer);
  const pallets = [
    ...station.layout.pallets.map(({ at }) => {
      return at;
    }),
    ...station.outbound,
  ].map(edges);
  const { x, z } = hex.centre(station.hex);
  const under = ({ at, size }: Pick<Case, 'at' | 'size'>) => {
    return station.layout.belts.find((one) => {
      return (
        Math.abs(layout.acrossBelt(one, at)) <= one.width / 2 &&
        Math.abs(at.y - size[1] / 2 - one.height) < ON
      );
    });
  };
  const before = JSON.stringify(station.cases);

  Object.values(station.cases).forEach((own) => {
    const pose = station.said.get(own.id);

    if (!pose || now.has(own.id)) {
      return;
    }

    const { flat } = physics.lying(pose);

    if (!flat) {
      return loose.prop(station, own, pose);
    }

    const [w, , d] = flat.size;
    const quarter = Math.round((flat.yaw - own.yaw) / (Math.PI / 2));
    const { propped: _was, ...rest } = own;
    const level: Case = {
      ...rest,
      at: pose.at,
      size: quarter % 2 ? [d, flat.size[1], w] : [w, flat.size[1], d],
      yaw: flat.yaw - (quarter * Math.PI) / 2,
    };
    const home =
      !station.loose.has(own.id) &&
      pallets.find((one) => {
        return onBuffer(one, own);
      });
    const aside = buffer && onBuffer(buffer, pose);
    const belt = under(level);
    const to = loose.bound(station, own);

    if (own.propped) {
      station.noted.delete(own.id);
    }

    // A case on the buffer is on its queue (D132), and one the arm took off a belt waits where it rode.
    if (
      aside ||
      (home && onBuffer(home, pose)) ||
      (belt && belt === under(own))
    ) {
      if (aside && !station.aside.has(own.id)) {
        station.aside.set(own.id, to);
      }

      station.cases = { ...station.cases, [own.id]: level };
      station.loose.delete(own.id);
      station.queue = station.queue.filter(({ target, of }) => {
        return target !== own.id || of !== LOOSE;
      });

      return;
    }

    if (belt) {
      return loose.ride(station, level, belt, to);
    }

    if (
      hex.index(hex.at({ x: pose.at.x + x, z: pose.at.z + z })) !==
      hex.index(station.hex)
    ) {
      return loose.hand(station, level, to);
    }

    loose.keep(station, level, to);
  });

  if (JSON.stringify(station.cases) === before) {
    return;
  }

  station.dirty = true;
  show(station);
};

export { rested };
