import type { Box, Placement, Solids } from 'arm/protocol';
import type { Hex } from 'arm/grid/hex';
import type { Layout } from 'arm/grid/layout';
import type { Target } from 'arm/hub/board';
import type * as commands from 'arm/station/commands';
import type { Event, Other, Rider } from 'arm/station/events';
import type { Case } from 'arm/station/spec';
import type { Picture, Station } from 'arm/station/state';

/** Which arm a station runs, and where it starts. */
type Spec = Pick<Station, 'id' | 'hex' | 'layout'>;

/**
 * What the hub gives a station with each tick: how many steps to run its
 * arm's world, whether the floor plays (D181), whether it is held, the pallets on its cell's slots
 * as the board has them, what rides the belts past it and which of them
 * run, the cases the hub offers it at a belt's end, the loose cases it
 * hands the arm, and the cases other worlds and the hub hold within its
 * reach with how many can be there at once, when those have changed since
 * the last tick (D178).
 */
type Input = {
  steps: number;
  playing: boolean;
  paused: boolean;
  targets: Target[];
  riders: Rider[];
  moving: string[];
  offered: Rider[];
  handed: { own: Case; to: Hex | null }[];
  others: { cases: Other[]; room: number } | null;
};

/** What the hub sends a station: each tick, and between ticks the changes it makes to the floor, which the station takes before its next tick. */
type Inbound =
  | ({ type: 'tick' } & Input)
  | { type: 'buffer'; queue: string[] }
  | { type: 'leave' }
  | { type: 'load'; catalogue: Box[] }
  | { type: 'obstacles'; catalogue: Box[]; moved: boolean }
  | { type: 'pile'; id: string; cases: Case[] }
  | { type: 'relayout'; layout: Layout }
  | { type: 'relocate'; to: Parameters<typeof commands.relocate>[1] }
  | { type: 'solids'; solids: Omit<Solids, 'cases'> };

/** A station's answer to a tick: what it said since the last, its picture as it stands now, and the cases of its arm's world that moved (D178). */
type Answer = { events: Event[]; picture: Picture; moved: Placement[] };

export type { Answer, Inbound, Input, Spec };
