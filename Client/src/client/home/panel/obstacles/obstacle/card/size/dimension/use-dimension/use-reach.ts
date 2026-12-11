import { useMemo } from 'react';

import type { Obstacle } from 'arm/protocol';
import * as place from 'arm/hub/room';

import { useHomeContext } from 'arm/client/home/context';

import {
  axesOf,
  type Dimension,
  type Reach,
} from 'arm/client/home/panel/obstacles/obstacle/card/size/dimension/limits';

type Props = { box?: Obstacle; dimension: Dimension; focused: boolean };

// How far the sides can grow is worked out only while the field has focus, and again only when the floor or the obstacle changes: it takes many checks, and a drag changes the obstacle many times a second.
const useReach = ({ box, dimension, focused }: Props) => {
  const { room } = useHomeContext();

  return useMemo(() => {
    return Object.fromEntries(
      focused && box
        ? axesOf({ shape: box.shape, dimension })
            .filter((axis) => {
              return axis !== 'y';
            })
            .map((axis) => {
              return [axis, place.reach(room(), box, axis)];
            })
        : []
    ) as Reach;
  }, [box, dimension, focused, room]);
};

export { useReach };
