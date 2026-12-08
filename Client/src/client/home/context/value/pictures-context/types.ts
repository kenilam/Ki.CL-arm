import type { Case } from 'arm/station/spec';

// What a picture shows: the arm, a pallet with these cases on it, each placed from its centre, or a belt that many cells long with its pickup arm.
type Subject =
  | { kind: 'arm' }
  | { kind: 'pallet'; cases: Case[] }
  | { kind: 'belt'; length: number };

export type { Subject };
