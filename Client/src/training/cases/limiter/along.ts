import * as arm from 'arm/model/arm';
import * as chain from 'arm/model/description/chain';

import { REST } from './constants';

/** The change along shoulder and elbow that moves the pad `travel` in a tick, found by halving. */
const along = (travel: number) => {
  const moved = (by: number) => {
    const [from, to] = [
      REST,
      [0, by, by, 0, 0].map((value, index) => {
        return REST[index] + value;
      }),
    ].map((values) => {
      return chain.pad({ description: arm.MODEL, values });
    });

    return Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
  };
  let [low, high] = [0, 0.1];

  for (let step = 0; step < 60; step += 1) {
    const middle = (low + high) / 2;

    [low, high] = moved(middle) < travel ? [middle, high] : [low, middle];
  }

  return [0, low, low, 0, 0];
};

export { along };
