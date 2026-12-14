import type { Preset } from 'arm/client/home/context/value/setup-context/presets/preset';

const BLOCKS = [
  {
    id: 'block-1',
    shape: 'block',
    min: { x: 12.09545830613257, y: 1.3604523986794546, z: 9.366524380848269 },
    max: { x: 12.695458306132572, y: 1.9604523986794542, z: 9.96652438084827 },
  },
  {
    id: 'block-2',
    shape: 'block',
    min: { x: 2.253812861432635, y: 0, z: 1.96476989869877 },
    max: { x: 2.6538128614326353, y: 0.6, z: 2.5647698986987697 },
  },
  {
    id: 'block-3',
    shape: 'block',
    min: {
      x: 16.536690865723166,
      y: 3.552713678800501e-15,
      z: 4.545791862531367,
    },
    max: { x: 17.136690865723168, y: 0.6000000000000035, z: 5.145791862531368 },
  },
] satisfies Preset['obstacles'];

export { BLOCKS };
