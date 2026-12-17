import { NUMBERS } from 'arm/policy';
import { CASES } from 'arm/training/constants';

import { before } from './before';
import { MOVE, REST, SECONDS, STILL } from './constants';
import { steady } from './steady';

const NAMES = ['yaw', 'shoulder', 'elbow', 'wrist', 'roll'];

/** A joint's edges: its change in speed just inside and outside what its acceleration allows, its target just inside and outside the band, and its last change just inside and outside the room before each of its limits. */
const joint = ({
  limit,
  index,
  sides,
}: {
  limit: (typeof NUMBERS.joints)[number]['limit'];
  index: number;
  sides: { name: string; by: number }[];
}) => {
  const { accel, brake, band } = CASES.edge;
  const gentle = 0.01;
  const { acceleration = 0, lower, upper } = limit ?? {};
  const most = acceleration * SECONDS ** 2;
  const limits = [
    { name: 'lower', at: lower, toward: -1 },
    { name: 'upper', at: upper, toward: 1 },
  ];

  return sides.flatMap(({ name, by }) => {
    return [
      {
        name: `accel-${NAMES[index]}-${name}`,
        input: {
          ...steady(STILL),
          action: STILL.with(index, (most + by * accel) / MOVE[index]),
        },
      },
      {
        name: `band-${NAMES[index]}-${name}`,
        input: {
          ...steady(STILL.with(index, gentle)),
          joints: REST.with(
            index,
            REST[index] + gentle - NUMBERS.band * MOVE[index] - by * band
          ),
        },
      },
      ...limits.flatMap(({ name: side, at, toward }) => {
        if (at === undefined) {
          return [];
        }

        const target = REST.with(
          index,
          at - toward * before(acceleration, gentle - by * brake)
        );

        return [
          {
            name: `brake-${NAMES[index]}-${side}-${name}`,
            input: {
              ...steady(STILL.with(index, toward * gentle)),
              target,
              joints: target,
            },
          },
        ];
      }),
    ];
  });
};

export { joint };
