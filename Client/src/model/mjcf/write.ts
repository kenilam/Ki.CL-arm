import type { MainModule } from '@mujoco/mujoco';
import { XMLBuilder, XMLParser } from 'fast-xml-parser';

import type { Description } from 'arm/model/description';
import * as joints from 'arm/model/description/joints';
import type { Sidecar } from 'arm/model/description/parse';

import { bodies } from './bodies';
import { GROUP } from './constants';
import { convert } from './convert';
import { attributesOf, childrenOf, type Node, tagOf } from './node';

const OPTIONS = {
  preserveOrder: true,
  ignoreAttributes: false,
  attributeNamePrefix: '',
};

const write = ({
  actuators,
  description,
  mujoco,
  urdf,
}: {
  actuators: Sidecar['actuators'];
  description: Description;
  mujoco: MainModule;
  urdf: string;
}) => {
  const [root] = new XMLParser(OPTIONS).parse(
    convert({ mujoco, urdf })
  ) as Node[];
  const sections = childrenOf(root);
  const worldbody = sections.find((section) => {
    return tagOf(section) === 'worldbody';
  })!;
  childrenOf(worldbody).forEach((node) => {
    node[':@'] = { ...attributesOf(node), childclass: 'arm' };
    bodies({ description, node });
  });

  root[tagOf(root)] = [
    ...sections.filter((section) => {
      return tagOf(section) === 'compiler';
    }),
    { option: [], ':@': { integrator: 'implicitfast' } },
    {
      default: [
        { joint: [], ':@': { actuatorgravcomp: 'true' } },
        {
          default: [
            {
              geom: [],
              ':@': { contype: '1', conaffinity: '0', group: String(GROUP) },
            },
          ],
          ':@': { class: 'arm' },
        },
      ],
    },
    worldbody,
    {
      actuator: joints.movable({ description }).map((joint) => {
        return {
          position: [],
          ':@': {
            name: joint.name,
            joint: joint.name,
            kp: String(actuators[joint.name].kp),
            kv: String(actuators[joint.name].kv),
            ...(joint.type === 'revolute' ? { inheritrange: '1' } : {}),
          },
        };
      }),
    },
  ];

  return `${new XMLBuilder({
    ...OPTIONS,
    format: true,
    indentBy: '  ',
    suppressEmptyNode: true,
  })
    .build([root])
    .trim()}\n`;
};

export { write };
