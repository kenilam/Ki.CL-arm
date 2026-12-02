import { XMLParser } from 'fast-xml-parser';

import type { Description } from 'arm/model/description';

import * as joint from './joint';
import * as shape from './shape';

type Sidecar = Pick<
  Description,
  'tool' | 'solver' | 'reach' | 'rest' | 'sensors'
>;

type Robot = {
  name: string;
  link: (joint.Element & { collision?: shape.Read[] })[];
  joint: joint.Read[];
};

const ARRAYS = ['robot.link', 'robot.joint', 'robot.link.collision'];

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
  const links = robot.link.map(({ name = '', collision = [] }) => {
    return { name, collision: collision.map(shape.read) };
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
    ...sidecar,
    id: robot.name,
    links,
    joints: robot.joint.map(joint.read),
  };
};

export { read };
export type { Sidecar };
