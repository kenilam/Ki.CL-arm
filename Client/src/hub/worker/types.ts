import type { Reason } from 'arm/grid/refused';
import type { Obstacle } from 'arm/protocol';
import type { Hex } from 'arm/grid/hex';
import type { Layout, Line as Geometry } from 'arm/grid/layout';
import type { Target } from 'arm/hub/board';
import type { Bounds } from 'arm/hub/room';
import type { Floor } from 'arm/hub/floor';
import type { Cell, Hub, Line, Riding, Structure } from 'arm/hub/hub';
import type * as state from 'arm/hub/state';
import type { Event } from 'arm/station/events';
import type { Case } from 'arm/station/spec';
import type { State, Walker } from 'arm/walker';

/**
 * What the console sends the hub. `floor` is the whole thing at once: the
 * hub builds from the configuration and is ready to run. `save` asks for the
 * floor as data between ticks, and `load` goes on from one, when the floor
 * moves between the page and the runner (D190, D198). The rest change a
 * running floor one piece at a time; `redraw` swaps one belt and its end
 * arm for another in one step, and `relocate` moves an arm or a belt with
 * its whole unit, or either refuses (D116, D125).
 */
type Inbound =
  | { type: 'floor'; floor: Floor }
  | { type: 'build'; cells: Cell[]; lines: Line[] }
  | { type: 'structure'; edit: number; cells: Cell[]; lines: Line[] }
  | { type: 'redraw'; edit: number; id: string; line: Line; cell: Cell }
  | ({ type: 'relocate'; edit: number } & Parameters<Hub['relocate']>[0])
  | { type: 'hold'; on: boolean }
  | { type: 'play'; on: boolean }
  | { type: 'view'; at: Parameters<Hub['view']>[0] }
  | { type: 'save' }
  | {
      type: 'load';
      floor: Uint8Array<ArrayBuffer>;
      frames?: Frame[];
    }
  | { type: 'block'; list: number; boxes: Obstacle[]; moved: boolean }
  | { type: 'drag'; id: string | null }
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
 * What the hub sends back, with `ready` from the runner once it has claimed the floor's lease, before its hub has a floor (D198): that a new floor was built, the floor saved and gzipped (D201), a copy of a floor on the runner once a second with how many messages its hub has heard (D202, D204), whether it plays, each station's layout
 * and the lines on the floor once built, the board as it changes, what rides
 * each line, the loose cases the hub holds, in the floor's frame (D178), the
 * walkers where they are (D188), and every station's events.
 */
type Outbound =
  | { type: 'ready' }
  | { type: 'built' }
  | { type: 'saved'; floor: Uint8Array<ArrayBuffer> }
  | { type: 'copy'; floor: Uint8Array<ArrayBuffer>; heard: number }
  | { type: 'playing'; on: boolean }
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
  | { type: 'loose'; cases: Case[] }
  | { type: 'walkers'; walkers: Walker[] }
  | { type: 'event'; hex: Hex; arm: string; event: Event }
  | { type: 'note'; event: Extract<Event, { type: 'note' }> }
  | ({ type: 'stats' } & Stats);

/** What moves on the floor as the page last heard it, the newest of each, sent with the `load` when the page takes a dropped floor over (D207): each arm's telemetry, each line's riders, the loose cases and the walkers. */
type Frame = Extract<
  Outbound,
  { type: 'event' | 'riders' | 'loose' | 'walkers' }
>;

/**
 * How hard the floor worked over the last second (D186): its pace, floor
 * time over real time, while it plays; its load, the mean tick's share of
 * a wake; the slowest tick and the steps a wake ran; the worlds built over
 * the last minute; the cases in the arms' worlds; the bytes of MuJoCo's
 * heap on every arm's thread; and each arm's last tick, heap and state.
 */
type Stats = {
  pace: number | null;
  load: number;
  slowest: number;
  steps: number;
  built: number;
  cases: number;
  heap: number;
  arms: {
    arm: string;
    took: number;
    heap: number;
    state: 'working' | 'paused' | 'held' | 'standby' | 'alarm';
  }[];
  /** The walkers' share of each update, as `load` is the floor's, and each walker's steps over the last second (D188). */
  walking: number;
  walkers: {
    walker: string;
    took: number;
    searches: number;
    state: State;
  }[];
  /** The runner's machine beside the load, only on a remote floor (D190). */
  machine?: Machine;
};

/**
 * The runner's machine over the last report (D190): its CPU time as a share
 * of every core, 1 being every core busy; its cores; the share of the time
 * each thread was busy, the hub's and each arm's; and its memory and the
 * most it may use, in bytes. Every core busy means too many arms, and cores
 * free with the load still high means one arm's world is slow.
 */
type Machine = {
  cpu: number;
  cores: number;
  hub: number;
  arms: { arm: string; busy: number }[];
  memory: number;
  limit: number;
};

/** What the worker gathers between reports of how hard the floor works: when it started, the ticks and their time, the slowest, the real time and floor time they covered, the steps they ran, and the worlds built in all at each report over the last minute (D186). */
type Meter = {
  since: number;
  ticks: number;
  took: number;
  slowest: number;
  wall: number;
  ran: number;
  steps: number;
  built: number[];
  walking: number;
  walkers: Map<string, { took: number; searches: number }>;
};

/** What the worker has learned of the cap, kept for the visit: the arms it lets run, the seconds in a row the load has stayed over or under, the seconds under it waits before it tries one more unit, and the seconds left of a grown cap's trial (D187). */
type Learning = {
  arms: number;
  over: number;
  under: number;
  wait: number;
  trial: number;
};

/** Everything the worker keeps between messages: the hub, its clock, and what the page was last told. */
type Session = {
  post: (message: Outbound[]) => void;
  /** Starts an arm's station on a thread of its own, the browser's worker or the runner's (D197). */
  connect: state.Hub['connect'];
  /** Whether the floor sends the page a copy of itself once a second, as only a floor on the runner does, and how many messages its thread has heard, each copy's count (D202, D205). */
  copies: boolean;
  heard: number;
  hub: Hub | null;
  last: number;
  /** The time the wall clock has run that the floor hasn't yet, in seconds, never more than a frame. */
  owed: number;
  /** Whether the arms are still answering the last tick: the next waits for every one. */
  ticking: boolean;
  /** Whether the floor is being saved or loaded (D198): ticks and the console's messages wait for it. */
  moving: boolean;
  shown: string;
  laid: number;
  /** The newest edit the hub applied, and the newest the page was told of. */
  edit: number;
  answered: number;
  loop: ReturnType<typeof setInterval> | null;
  /** What each line last carried, as the page was told it. */
  rode: Map<string, string>;
  /** The loose cases the hub holds, as the page was last told them. */
  loose: string;
  /** The walkers, as the page was last told them. */
  walked: string;
  /** Whether the floor plays, as the page was last told: a new floor plays (D174). */
  playing: boolean;
  /** The newest obstacles the console sent since the last wake, applied once on the next (D68). */
  blocks: { boxes: Obstacle[]; moved: boolean } | null;
  /** The obstacles as the page was last told them. */
  drawn: Obstacle[] | null;
  /** The newest obstacle list the console sent, applied or dropped by a new floor: each report of the obstacles names it (D154). */
  list: number;
  /** What the console sent that waits for the stations to answer: see `flush`. */
  inbox: Inbound[];
  meter: Meter;
  /** The cap as learned so far, carried to each floor built in the visit (D187). */
  learning: Learning;
};

/** A floor as `save` gives it: the hub, with the edit and obstacle list numbers the page counts on and what the console sent that the hub hasn't done yet. What's the machine's own, the meter and the learned cap, stays, and what the page was told is sent again (D190). */
type Saved = { hub: state.Saved } & Pick<
  Session,
  'edit' | 'list' | 'inbox' | 'blocks'
>;

export type {
  Frame,
  Inbound,
  Learning,
  Machine,
  Meter,
  Outbound,
  Saved,
  Session,
  Stats,
};
