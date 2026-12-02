import { XMLParser } from 'fast-xml-parser';

import type { Description, Joint, Shape, Vector } from 'arm/model/description';

type Sidecar = Pick<
  Description,
  'tool' | 'solver' | 'reach' | 'rest' | 'sensors'
>;

type Element = Record<string, string | undefined>;

type Collision = {
  origin?: Element;
  geometry: { box?: Element; cylinder?: Element };
};

type Robot = {
  name: string;
  link: (Element & { collision?: Collision[] })[];
  joint: (Element & {
    parent: Element;
    child: Element;
    origin?: Element;
    axis?: Element;
    limit?: Element;
  })[];
};

const TYPES = ['revolute', 'continuous', 'fixed'] as const;

const vector = (text = '0 0 0'): Vector => {
  const values = text.trim().split(/\s+/).map(Number);

  if (values.length !== 3 || values.some(Number.isNaN)) {
    throw new Error(`Not a vector: "${text}"`);
  }

  return [values[0], values[1], values[2]];
};

const joint = ({
  name,
  type,
  parent,
  child,
  origin,
  axis,
  limit,
}: Robot['joint'][number]): Joint => {
  if (!TYPES.includes(type as Joint['type'])) {
    throw new Error(`Joint ${name} is ${type}, which isn't supported`);
  }

  const read = {
    name: name ?? '',
    type: type as Joint['type'],
    parent: parent.link ?? '',
    child: child.link ?? '',
    origin: { xyz: vector(origin?.xyz), rpy: vector(origin?.rpy) },
    axis: vector(axis?.xyz ?? '1 0 0'),
  };

  if (!limit) {
    return read;
  }

  return {
    ...read,
    limit: {
      ...(limit.lower === undefined ? {} : { lower: Number(limit.lower) }),
      ...(limit.upper === undefined ? {} : { upper: Number(limit.upper) }),
      velocity: Number(limit.velocity),
    },
  };
};

const shape = ({ origin, geometry }: Collision): Shape => {
  const placed = {
    origin: { xyz: vector(origin?.xyz), rpy: vector(origin?.rpy) },
  };

  if (geometry.box) {
    return { ...placed, type: 'box', size: vector(geometry.box.size) };
  }

  if (geometry.cylinder) {
    return {
      ...placed,
      type: 'cylinder',
      radius: Number(geometry.cylinder.radius),
      length: Number(geometry.cylinder.length),
    };
  }

  throw new Error(
    `Collision geometry ${Object.keys(geometry).join(', ')} isn't supported`
  );
};

const parse = (urdf: string, sidecar: Sidecar): Description => {
  const { robot } = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    isArray: (_name, path) => {
      return (
        path === 'robot.link' ||
        path === 'robot.joint' ||
        path === 'robot.link.collision'
      );
    },
  }).parse(urdf) as { robot: Robot };
  const links = robot.link.map(({ name, collision = [] }) => {
    return { name: name ?? '', collision: collision.map(shape) };
  });
  const named = [
    sidecar.tool.link,
    ...sidecar.sensors.map(({ link }) => {
      return link;
    }),
  ];

  named.forEach((name) => {
    if (
      !links.some((link) => {
        return link.name === name;
      })
    ) {
      throw new Error(
        `The sidecar names the link ${name}, which isn't in the URDF`
      );
    }
  });

  return {
    id: robot.name,
    links,
    joints: robot.joint.map(joint),
    tool: sidecar.tool,
    solver: sidecar.solver,
    reach: sidecar.reach,
    rest: sidecar.rest,
    sensors: sidecar.sensors,
  };
};

export { parse };
export type { Sidecar };
