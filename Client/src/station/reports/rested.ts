import * as physics from 'arm/physics';
import type { Placement } from 'arm/protocol';
import { edges, onBuffer } from 'arm/station/placement';
import { show, type Station } from 'arm/station/state';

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
  const pallets = [
    ...station.layout.pallets.map(({ at }) => {
      return at;
    }),
    ...(station.layout.buffer ? [station.layout.buffer] : []),
    ...station.outbound,
  ].map(edges);
  const settled = Object.values(station.cases).flatMap((own) => {
    const pose = station.said.get(own.id);

    if (!pose || now.has(own.id)) {
      return [];
    }

    const { flat } = physics.lying(pose);
    const on = pallets.find((one) => {
      return onBuffer(one, own);
    });

    if (!flat || !on || !onBuffer(on, pose)) {
      return [];
    }

    const [w, h, d] = flat.size;
    const quarter = Math.round((flat.yaw - own.yaw) / (Math.PI / 2));
    const next = {
      ...own,
      at: pose.at,
      size: quarter % 2 ? [d, h, w] : [w, h, d],
      yaw: flat.yaw - (quarter * Math.PI) / 2,
    } satisfies typeof own;
    const same =
      next.yaw === own.yaw &&
      (['x', 'y', 'z'] as const).every((key) => {
        return next.at[key] === own.at[key];
      }) &&
      next.size.every((one, index) => {
        return one === own.size[index];
      });

    return same ? [] : [next];
  });

  if (!settled.length) {
    return;
  }

  station.cases = {
    ...station.cases,
    ...Object.fromEntries(
      settled.map((one) => {
        return [one.id, one];
      })
    ),
  };
  station.dirty = true;
  show(station);
};

export { rested };
