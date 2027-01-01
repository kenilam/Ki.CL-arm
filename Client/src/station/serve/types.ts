import type { Box, Placement, Solids, Walking } from 'arm/protocol';
import type { Hex } from 'arm/grid/hex';
import type { Layout } from 'arm/grid/layout';
import type { Target } from 'arm/hub/board';
import type * as commands from 'arm/station/commands';
import type { Event, Other, Rider } from 'arm/station/events';
import type { Case } from 'arm/station/spec';
import type * as controller from 'arm/controller/state';
import type { Picture, Saved as Kept, Station } from 'arm/station/state';

/** Which arm a station runs, where it starts, and the run whose policy moves it, if one does. */
type Spec = Pick<Station, 'id' | 'hex' | 'layout'> &
  Partial<Pick<Station, 'policy'>>;

/**
 * What the hub gives a station with each tick: how many steps to run its
 * arm's world, whether the floor plays (D181), whether it is held, the pallets on its cell's slots
 * as the board has them, what rides the belts past it and which of them
 * run, the cases the hub offers it at a belt's end, the loose cases it
 * hands the arm, the cases other worlds and the hub hold within its
 * reach with how many can be there at once, when those have changed since
 * the last tick (D178), and the people walking within its reach (D188).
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
  walkers: Walking[];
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
  | { type: 'save'; worlds: boolean }
  | { type: 'solids'; solids: Omit<Solids, 'cases'> };

/** How hard a station's thread works: the milliseconds its last tick took, the bytes of MuJoCo's heap on it, and how many worlds it has built (D186). */
type Stats = { took: number; heap: number; built: number };

/** A station's answer to a tick: what it said since the last, its picture as it stands now, the cases of its arm's world that moved (D178), and how hard its thread works. */
type Answer = {
  events: Event[];
  picture: Picture;
  moved: Placement[];
  stats: Stats;
};

/** Everything a station's thread keeps, as data: the station and its arm's controller, for the hub to move the floor to another machine (D190). */
type Saved = { station: Kept; arm: controller.Saved };

/** What a station's thread sends the hub: that it has booted, its worlds built (D208), the answer to a tick, or to a save. */
type Reply =
  | { type: 'built' }
  | ({ type: 'tick' } & Answer)
  | { type: 'save'; saved: Saved };

export type { Answer, Inbound, Input, Reply, Saved, Spec, Stats };
