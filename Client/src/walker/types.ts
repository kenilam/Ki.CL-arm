import type { Box } from 'arm/protocol';
import type { Room } from 'arm/hub/room';

type Point = Room['bounds']['min'];

type State = 'walking' | 'waiting' | 'holding' | 'walled';

type Walker = {
  id: string;
  at: Point;
  /** Metres. */
  height: number;
  heading: number;
  moving: boolean;
  state: State;
  goal: Point | null;
  path: Point[];
  /** Seconds. */
  left: number;
  /** On its way out of a unit standing by, or a step away from the walkers round it: once there it plans again at once. */
  leaving: boolean;
  /** Kept until its next goal. */
  avoid: Box[];
  seed: number;
  searches: number;
};

type Sight = {
  room: Room;
  walkers: Box[];
  closed: Set<string>;
};

/** The floor's squares for a walker of one height. */
type Grid = {
  height: number;
  origin: Point;
  columns: number;
  rows: number;
  standing: Uint8Array;
  closed: Uint8Array;
};

type Tick = { walker: Walker; sight: Sight; grid: Grid; dt: number };

export type { Grid, Point, Sight, State, Tick, Walker };
