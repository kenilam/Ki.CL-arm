import type { Shape } from 'arm/model/description';

import type { Element } from './joint';
import * as vector from './vector';

type Read = {
  origin?: Element;
  geometry: { box?: Element; cylinder?: Element; sphere?: Element };
};

const read = ({ origin, geometry }: Read): Shape => {
  const placed = {
    origin: { xyz: vector.read(origin?.xyz), rpy: vector.read(origin?.rpy) },
  };

  if (geometry.box) {
    return { ...placed, type: 'box', size: vector.read(geometry.box.size) };
  }

  if (geometry.cylinder) {
    return {
      ...placed,
      type: 'cylinder',
      radius: Number(geometry.cylinder.radius),
      length: Number(geometry.cylinder.length),
    };
  }

  if (geometry.sphere) {
    return {
      ...placed,
      type: 'sphere',
      radius: Number(geometry.sphere.radius),
    };
  }

  throw new Error(
    `Collision geometry ${Object.keys(geometry).join(', ')} isn't supported`
  );
};

export { read };
export type { Read };
