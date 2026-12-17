import { XMLParser } from 'fast-xml-parser';

import type { Description } from 'arm/model/description';

import * as joint from './joint';
import * as link from './link';
import type * as visual from './visual';

type Sidecar = Pick<
  Description,
  'tool' | 'solver' | 'reach' | 'rest' | 'sensors'
> & {
  actuators: Record<string, { kp: number; kv: number; acceleration: number }>;
};

type Robot = {
  name: string;
  link: link.Read[];
  joint: joint.Read[];
  material?: visual.Material[];
};

const ARRAYS = [
  'robot.link',
  'robot.joint',
  'robot.material',
  'robot.link.collision',
  'robot.link.visual',
];

const read = ({
  urdf,
  sidecar,
}: {
  urdf: string;
  sidecar: Sidecar;
}): Description => {
  const { robot } = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    isArray: (_name, path) => {
      return ARRAYS.some((array) => {
        return path === array;
      });
    },
  }).parse(urdf) as { robot: Robot };
  const materials = robot.material ?? [];
  const links = robot.link.map((one) => {
    return link.read({ link: one, materials });
  });
  const named = [
    sidecar.tool.link,
    ...sidecar.sensors.map(({ link }) => {
      return link;
    }),
  ];
  const missing = named.find((name) => {
    return !links.some((link) => {
      return link.name === name;
    });
  });

  if (missing) {
    throw new Error(
      `The sidecar names the link ${missing}, which isn't in the URDF`
    );
  }

  return {
    solver: sidecar.solver,
    tool: sidecar.tool,
    reach: sidecar.reach,
    rest: sidecar.rest,
    sensors: sidecar.sensors,
    id: robot.name,
    links,
    joints: robot.joint.map((one) => {
      return joint.read({
        joint: one,
        acceleration: sidecar.actuators[one.name ?? '']?.acceleration,
      });
    }),
  };
};

export { read };
export type { Sidecar };
