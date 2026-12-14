import type { Preset } from 'arm/client/home/context/value/setup-context/presets/preset';

const PALLETS = [
  { at: { parent: { q: 0, r: 0 }, slot: 0 }, to: { q: 5, r: 0 }, count: 2 },
  { at: { parent: { q: 0, r: 0 }, slot: 3 }, to: { q: 5, r: 0 }, count: 7 },
  { at: { parent: { q: 2, r: 0 }, slot: 0 }, to: { q: 5, r: 0 }, count: 6 },
  {
    at: { parent: { q: 2, r: 0 }, slot: 4 },
    to: { q: 5, r: 0 },
    count: 10,
  },
  { at: { parent: { q: 2, r: 0 }, slot: 3 }, to: { q: 5, r: 0 }, count: 5 },
  {
    at: { parent: { q: 4, r: -1 }, slot: 0 },
    to: { q: 5, r: 0 },
    count: 2,
  },
  {
    at: { parent: { q: 4, r: -1 }, slot: 1 },
    to: { q: 5, r: 0 },
    count: 6,
  },
  {
    at: { parent: { q: 4, r: -1 }, slot: 2 },
    to: { q: 5, r: 0 },
    count: 8,
  },
  {
    at: { parent: { q: 5, r: 4 }, slot: 0 },
    to: { q: 7, r: 4 },
    count: 12,
  },
  { at: { parent: { q: 3, r: 3 }, slot: 0 }, to: { q: 7, r: 4 }, count: 2 },
  {
    at: { parent: { q: 3, r: 0 }, slot: 0 },
    to: { q: 5, r: 0 },
    count: 16,
  },
] satisfies Preset['pallets'];

export { PALLETS };
