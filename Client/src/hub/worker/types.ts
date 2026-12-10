import type { Reason } from 'arm/grid/refused';
import type { Obstacle } from 'arm/protocol';
import type { Wire } from 'arm/controller/remote';
import type { Hex } from 'arm/grid/hex';
import type { Layout, Line as Geometry } from 'arm/grid/layout';
import type { Target } from 'arm/hub/board';
import type { Bounds } from 'arm/hub/room';
import type { Floor } from 'arm/hub/floor';
import type { Cell, Hub, Line, Riding, Structure } from 'arm/hub/hub';
import type { Event } from 'arm/station/events';

/**
 * What the console sends the hub. `floor` is the whole thing at once: the
 * hub builds from the configuration and is ready to run. The rest change a
 * running floor one piece at a time; `redraw` swaps one belt and its end
 * arm for another in one step, and `relocate` moves an arm or a belt with
 * its whole unit, or either refuses (D116, D125). A `link` puts the arms on a bridge at
 * that address rather than in workers here, and `link` on its own moves the
 * arms of a running floor there, or back, without starting it over.
 */
type Inbound =
  | { type: 'floor'; floor: Floor; link?: string }
  | { type: 'build'; cells: Cell[]; lines: Line[]; link?: string }
  | { type: 'structure'; edit: number; cells: Cell[]; lines: Line[] }
  | { type: 'redraw'; edit: number; id: string; line: Line; cell: Cell }
  | ({ type: 'relocate'; edit: number } & Parameters<Hub['relocate']>[0])
  | { type: 'link'; link?: string }
  | { type: 'hold'; on: boolean }
  | { type: 'load'; hex: Hex }
  | { type: 'block'; list: number; boxes: Obstacle[]; moved: boolean }
  | {
      type: 'place';
      edit: number;
      target: Omit<Target, 'claimed' | 'leaving' | 'version'>;
    }
  | {
      type: 'move';
      edit: number;
      moves: {
        from: string;
        target: Omit<Target, 'claimed' | 'leaving' | 'version'>;
      }[];
    }
  | { type: 'plan'; id: string; queue?: string[]; to?: Hex }
  | { type: 'buffer'; arm: string; queue: string[] }
  | { type: 'remove'; edit: number; id: string }
  | { type: 'ride'; line: string; riders: Riding[] };

/**
 * What the hub sends back: that a new floor was built, each station's layout
 * and the lines on the floor once built, the board as it changes, what rides
 * each line, and every station's events.
 */
type Outbound =
  | { type: 'built' }
  | {
      type: 'layouts';
      stations: { arm: string; hex: Hex; layout: Layout }[];
      lines: Geometry[];
      bounds: Bounds;
      structure: Structure;
      edit: number;
    }
  | { type: 'board'; targets: Target[] }
  | { type: 'refused'; edit: number; reason: Reason }
  | { type: 'obstacles'; list: number; boxes: Obstacle[] }
  | { type: 'riders'; line: string; riders: Riding[]; running: boolean }
  | { type: 'event'; hex: Hex; arm: string; event: Event }
  | { type: 'note'; event: Extract<Event, { type: 'note' }> };

/** Everything the worker keeps between messages: the hub, the bridge's wire, its clock, and what the page was last told. */
type Session = {
  post: (message: Outbound[]) => void;
  hub: Hub | null;
  wire: Wire | null;
  last: number;
  /** The time the wall clock has run that the floor hasn't yet, in seconds, never more than a frame. */
  owed: number;
  /** Whether the arms are still answering the last tick: the next waits for every one. */
  ticking: boolean;
  shown: string;
  laid: number;
  /** The newest edit the hub applied, and the newest the page was told of. */
  edit: number;
  answered: number;
  loop: ReturnType<typeof setInterval> | null;
  /** What each line last carried, as the page was told it. */
  rode: Map<string, string>;
  /** The newest obstacles the console sent since the last wake, applied once on the next (D68). */
  blocks: { boxes: Obstacle[]; moved: boolean } | null;
  /** The obstacles as the page was last told them. */
  drawn: Obstacle[] | null;
  /** The newest obstacle list the console sent, applied or dropped by a new floor: each report of the obstacles names it (D154). */
  list: number;
};

export type { Inbound, Outbound, Session };
