import type { Case } from 'arm/station/spec';

import { build } from './build';

const AXES = ['x', 'y', 'z'] as const;

// A spot is taken when a case's centre sits inside it, so a case on the spot below, which only touches it, doesn't count, and one a rounding error off still does.
const inside = ({ one, spot }: { one: Case; spot: Case }) => {
  return AXES.every((axis, index) => {
    return Math.abs(one.at[axis] - spot.at[axis]) < spot.size[index] / 2;
  });
};

// A pile at a new count, with its cases kept where they are: the free spots fill in stacking order, lowest first, and cases come off the top. A new case has an id of its own, since one that left may still be on the floor under its spot's id (D153).
const recount = ({
  id,
  cases,
  count,
}: {
  id: string;
  cases: Case[];
  count: number;
}) => {
  const spots = build({ id, count: Infinity });
  const order = (one: Case) => {
    return spots.findIndex((spot) => {
      return inside({ one, spot });
    });
  };
  const kept = cases
    .toSorted((a, b) => {
      return order(a) - order(b);
    })
    .slice(0, count);
  const free = spots.filter((spot) => {
    return !cases.some((one) => {
      return inside({ one, spot });
    });
  });

  return [
    ...kept,
    ...free.slice(0, count - kept.length).map((spot) => {
      return { ...spot, id: crypto.randomUUID() };
    }),
  ];
};

export { recount };
