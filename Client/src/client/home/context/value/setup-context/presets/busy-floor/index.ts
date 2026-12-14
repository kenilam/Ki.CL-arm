import type { Preset } from 'arm/client/home/context/value/setup-context/presets/preset';

import { BLOCKS } from './blocks';
import { PALLETS } from './pallets';
import { WALKERS } from './walkers';

const BUSY_FLOOR = {
  id: '49a4fd45-812a-445a-82d7-2657d9daf762' as const,
  stations: [
    { hex: { q: 0, r: 0 }, arm: 'arm-a' },
    { hex: { q: 5, r: 0 }, arm: '132868a9-41a6-4303-a982-c59dff3d15fa' },
    { hex: { q: 2, r: 0 }, arm: '95c313e4-600d-4764-a7e7-bb0d2e7d1566' },
    { hex: { q: 4, r: -1 }, arm: '1969dbd0-6105-4f02-80b4-97a1f869c9b7' },
    { hex: { q: 3, r: 0 }, arm: '55092886-4891-4503-86d9-784a2999c707' },
    { hex: { q: 3, r: 3 }, arm: '57b8c4a0-a147-401a-af22-654ec76e81af' },
    { hex: { q: 7, r: 4 }, arm: '54f014ae-b1f9-43fd-8f3e-9e4f6b715975' },
    { hex: { q: 5, r: 4 }, arm: '1bbb868b-095b-4f64-b6ab-0a1ebc4e0dcc' },
  ],
  belts: [
    {
      id: '9d61ee39-8b9d-472b-8215-7ef5bfb4bb3b',
      cells: [
        { q: 0, r: 0 },
        { q: 1, r: 0 },
        { q: 2, r: 0 },
        { q: 3, r: 0 },
        { q: 4, r: 0 },
        { q: 5, r: 0 },
      ],
    },
    {
      id: '742f0763-db90-422a-b231-94a0cb1b6bdd',
      cells: [
        { q: 2, r: 4 },
        { q: 3, r: 4 },
        { q: 4, r: 4 },
        { q: 5, r: 4 },
        { q: 6, r: 4 },
        { q: 7, r: 4 },
      ],
    },
  ],
  pallets: PALLETS,
  obstacles: [...BLOCKS, ...WALKERS],
} satisfies Preset;

export { BUSY_FLOOR };
