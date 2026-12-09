import type { Belt, Layout } from 'arm/grid/layout';

import type { World } from './spec';

const BELT: Belt = {
  id: 'a>b',
  heading: Math.PI / 6,
  lateral: 1.4,
  along: 0,
  zone: [-2, 2],
  drops: [0, -0.5, 0.5],
  pick: 0,
  height: 0.55,
  width: 0.7,
  speed: 0.35,
  end: false,
  downstream: [{ q: 1, r: 0 }],
};

const LAYOUT: Layout = {
  pallets: [{ id: 'p1', side: 3, at: [-1.309, 0, -0.756] }],
  buffer: [0, 0, 1.512],
  belts: [BELT],
  shared: [],
};

const WORLD: World = {
  cases: {
    '0-0-0': {
      id: '0-0-0',
      mass: 9,
      size: [0.3, 0.3, 0.4],
      at: { x: -1.619, y: 0.294, z: -0.961 },
      yaw: 0,
    },
    '0-0-1': {
      id: '0-0-1',
      mass: 9,
      size: [0.3, 0.3, 0.4],
      at: { x: -1.619, y: 0.294, z: -0.551 },
      yaw: 0,
    },
    '0-1-0': {
      id: '0-1-0',
      mass: 9,
      size: [0.3, 0.3, 0.4],
      at: { x: -1.309, y: 0.294, z: -0.961 },
      yaw: 0,
    },
    '0-1-1': {
      id: '0-1-1',
      mass: 9,
      size: [0.3, 0.3, 0.4],
      at: { x: -1.309, y: 0.294, z: -0.551 },
      yaw: 0,
    },
    '0-2-0': {
      id: '0-2-0',
      mass: 9,
      size: [0.3, 0.3, 0.4],
      at: { x: -0.999, y: 0.294, z: -0.961 },
      yaw: 0,
    },
    '0-2-1': {
      id: '0-2-1',
      mass: 9,
      size: [0.3, 0.3, 0.4],
      at: { x: -0.999, y: 0.294, z: -0.551 },
      yaw: 0,
    },
    '1-0-0': {
      id: '1-0-0',
      mass: 15,
      size: [0.6, 0.35, 0.4],
      at: { x: -1.309, y: 0.619, z: -0.961 },
      yaw: 0,
    },
    '1-0-1': {
      id: '1-0-1',
      mass: 15,
      size: [0.6, 0.35, 0.4],
      at: { x: -1.309, y: 0.619, z: -0.551 },
      yaw: 0,
    },
    '2-0-0': {
      id: '2-0-0',
      mass: 12,
      size: [0.4, 0.3, 0.5],
      at: { x: -1.514, y: 0.944, z: -0.756 },
      yaw: 0,
    },
    '2-1-0': {
      id: '2-1-0',
      mass: 12,
      size: [0.4, 0.3, 0.5],
      at: { x: -1.104, y: 0.944, z: -0.756 },
      yaw: 0,
    },
  },
  obstacles: [],
};

export { LAYOUT, WORLD };
