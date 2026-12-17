import type { Joint } from 'arm/model/description';

import * as vector from './vector';

type Element = Record<string, string | undefined>;

type Read = Element & {
  parent: Element;
  child: Element;
  origin?: Element;
  axis?: Element;
  limit?: Element;
};

const TYPES = ['revolute', 'continuous', 'fixed'];

const limits = ({
  limit: { lower, upper, velocity },
  acceleration,
}: {
  limit: Element;
  acceleration: number;
}) => {
  return {
    ...(lower === undefined ? {} : { lower: Number(lower) }),
    ...(upper === undefined ? {} : { upper: Number(upper) }),
    velocity: Number(velocity),
    acceleration,
  };
};

const read = ({
  joint: { name = '', type = '', parent, child, origin, axis, limit },
  acceleration,
}: {
  joint: Read;
  acceleration: number | undefined;
}): Joint => {
  if (!TYPES.includes(type)) {
    throw new Error(`Joint ${name} is ${type}, which isn't supported`);
  }

  const joint = {
    name,
    type: type as Joint['type'],
    parent: parent.link ?? '',
    child: child.link ?? '',
    origin: { xyz: vector.read(origin?.xyz), rpy: vector.read(origin?.rpy) },
    axis: vector.read(axis?.xyz ?? '1 0 0'),
  };

  if (!limit) {
    return joint;
  }

  if (acceleration === undefined) {
    throw new Error(`The sidecar gives joint ${name} no acceleration`);
  }

  return { ...joint, limit: limits({ limit, acceleration }) };
};

export { read };
export type { Element, Read };
