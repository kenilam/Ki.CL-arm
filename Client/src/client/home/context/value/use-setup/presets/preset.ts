import type { floor } from './floor';

// A pallet's pile is built from its slot and count, so it isn't stored and comes back the same.
type Preset = { id: string } & Parameters<typeof floor>[0]['preset'];

// `origin` is the preset it was made from.
type Saved = Preset & { name: string; origin: string };

export type { Preset, Saved };
