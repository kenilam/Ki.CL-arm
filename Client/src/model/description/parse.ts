import { XMLParser } from 'fast-xml-parser';

import type { Description, Joint, Vector } from 'arm/model/description';

type Sidecar = Pick<Description, 'tool' | 'solver'>;

type Element = Record<string, string | undefined>;

type Robot = {
  name: string;
  link: Element[];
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

const parse = (urdf: string, sidecar: Sidecar): Description => {
  const { robot } = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    isArray: (_name, path) => {
      return path === 'robot.link' || path === 'robot.joint';
    },
  }).parse(urdf) as { robot: Robot };
  const links = robot.link.map(({ name }) => {
    return name ?? '';
  });

  if (!links.includes(sidecar.tool.link)) {
    throw new Error(`The tool's link ${sidecar.tool.link} isn't in the URDF`);
  }

  return {
    id: robot.name,
    links,
    joints: robot.joint.map(joint),
    tool: sidecar.tool,
    solver: sidecar.solver,
  };
};

export { parse };
export type { Sidecar };
