import type { Obstacle } from 'arm/protocol';
import type { Hex } from 'arm/grid/hex';
import type { Line as Geometry } from 'arm/grid/layout';
import type { Board, Target } from 'arm/hub/board';
import type { Bounds } from 'arm/hub/room';
import type { Event, Rider } from 'arm/station/events';
import type { Saved as Kept, Spec, Station } from 'arm/station';
import type { Case } from 'arm/station/spec';
import type { Grid, Walker } from 'arm/walker';

/** One arm in one cell of the grid. */
type Cell = { hex: Hex; arm: string };

/** A belt line, by the cells it's laid past, in a row: any arm within reach of it, on either side, works it. */
type Line = { id: string; cells: Hex[] };

/** An event from one station, with where it came from, or a note of the floor's own about what no arm can tell (D160). */
type Tagged =
  | { hex: Hex; arm: string; event: Event }
  | { hex: null; arm: null; event: Extract<Event, { type: 'note' }> };

/** A case on a line, `at` metres from the line's origin. */
type Riding = Omit<Rider, 'distance'> & { at: number };

/** Everything the hub keeps between ticks. */
type Hub = {
  cells: Cell[];
  lines: Line[];
  /** The training run whose policy moves the arms, or null on rules, which each station gets as it starts and the floor is saved with (D267, D370). */
  policy: string | null;
  leaving: { cells: Set<string>; lines: Set<string> };
  laid: number;
  /** Starts the station for an arm, wherever it runs, made again from `saved` when there is one (D190). */
  connect: (spec: Spec & { saved?: Kept }) => Station;
  /** Each line as laid on the floor. */
  floor: Geometry[];
  bounds: Bounds;
  /** Each station, by its cell's index. */
  stations: Map<string, Station>;
  /** What each station's arm was last told stands round it, as its stamp. */
  told: WeakMap<Station, string>;
  /** The cases other worlds hold within each station's reach, as last sent it, as a stamp (D178). */
  shown: WeakMap<Station, string>;
  targets: Map<string, Target>;
  riders: Map<string, Riding[]>;
  /** Whether each line's belt is running, as of the last tick. */
  running: Map<string, boolean>;
  /** The arms with their alarm on, each held till its alarm is off, while the rest of the floor goes on (D185). */
  alarms: Set<string>;
  /** Whether the visitor holds the floor while they drag a change to its stations: every belt stands and every arm holds (D163). */
  held: boolean;
  /** Whether the floor plays. The visitor pauses it and plays it again; paused, no time passes: no world steps and every belt stands, while the stations still take changes (D174, D181). */
  playing: boolean;
  /** The most arms the visitor's machine runs at real time, as the hub's worker learns it from its load; no limit until it learns one (D187). */
  cap: number;
  /** Where the view's middle meets the floor, as the page last said once the view came to rest; until it says, the floor's own middle. The units nearest it run first (D187). */
  view: { x: number; z: number } | null;
  /** The arms of the units beyond the cap, picked each tick, and of the units standing by while a station in them builds its worlds after a takeover: their time stands still while the rest of the floor plays (D187, D208). */
  waiting: Set<string>;
  /** The arms of `waiting` that wait for a station building its worlds, not for the cap (D208). */
  standing: Set<string>;
  /** Every obstacle as the visitor placed it, each walker where it was put: the list the page keeps. */
  placed: Obstacle[];
  /** The obstacles that stand on the floor, in its frame. Every station gets them in its own. */
  blocks: Obstacle[];
  /** The people walking the floor, by id, each where it is now (D188). */
  walkers: Map<string, Walker>;
  /** The obstacle the visitor drags: a walker stands while it's dragged. */
  dragging: string | null;
  /** The floor's squares the walkers find their way on, one for each height a walker has, built again only once what stands changes, as its stamp says. */
  grid: { stamp: string; built: Map<number, Grid> } | null;
  /** The walkers the floor has said are walled in, each said once until it walks again. */
  walled: Set<string>;
  /** What walking took on the last tick, in milliseconds: all the walkers, with what they saw and their squares, and each one's step with the ways it searched for (D188). */
  stepped: {
    took: number;
    walkers: Map<string, { took: number; searches: number }>;
  };
  events: Tagged[];
  /** The pallets the floor has said no arm reaches, each said once (D160). */
  unreached: Set<string>;
  /** Cases knocked loose into a cell with no arm, or outside every cell, in the floor's frame, each with where it's bound; an arm in its cell takes it (D178). */
  loose: Map<string, { own: Case; to: Hex | null }>;
  /** The loose cases the floor has said no arm reaches, each said once. */
  stranded: Set<string>;
  /** What the arms read and write. */
  board: Board;
};

type Structure = Pick<Hub, 'cells' | 'lines' | 'leaving'>;

/**
 * A hub as `save` gives it: each station as it saved itself, and what each
 * was last told, by its cell, in place of the stations themselves; the
 * board and the walkers' squares are made again from the rest (D190).
 */
type Saved = Omit<
  Hub,
  'connect' | 'stations' | 'told' | 'shown' | 'grid' | 'board'
> & {
  stations: Map<string, Kept>;
  told: Map<string, string>;
  shown: Map<string, string>;
};

export type { Cell, Hub, Line, Riding, Saved, Structure, Tagged };
