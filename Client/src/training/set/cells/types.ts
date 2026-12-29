import type { Drive } from 'arm/controller/servo';
import type { Goal, Reading } from 'arm/policy';
import type {
  Box,
  Obstacle,
  Placement,
  Point,
  Shape,
  Walking,
} from 'arm/protocol';

/** A case as the arm's world has it: its sizes along its own axes, its centre and its turn, its mass in kilograms, and how fast it moves and spins, in metres and radians a second about the arm's axes. */
type Case = Placement & { mass: number; velocity: Point; spin: Point };

/**
 * What the engine measures of a cell for the curriculum to order it by
 * (D309): the bodies its copy holds, by kind, the other arms' cases counted
 * once each that came into reach during the 20 s (D311, D312, D315); the
 * walkers that came, and how near the nearest came to the base along the
 * floor (D313); the judge's distances at the start (D316); and the seconds
 * the rules arm took to let go of the case or end its plan at rest, null when
 * it didn't within the judge's time, and whether it stopped first (D314).
 */
type Difficulty = {
  within: Record<
    'cases' | 'pallets' | 'belts' | 'others' | Exclude<Shape, 'walker'>,
    number
  >;
  walkers: { passing: number; nearest: number | null };
  distances: { case: number | null; spot: number | null; rest: number | null };
  rules: { took: number | null; stopped: boolean };
};

/**
 * A start for training to practise (D303, D376), in the arm's own frame:
 * where it came from, so it can be played again (the floor's preset, the
 * queue its build took, which build of it, the arm and the floor time in
 * seconds); its job, by the floor time of its goal's start, and its step
 * counted from the job's end, a step at each change of kind of move and at each start near the set-down, 1 being the rules arm's `place`, with the case on the pile at its spot (D376, D382, D418);
 * where the case's centre was when the pad took it, once it has; the arm as
 * the policy reads it, with its motors' state; what
 * stands round it as its MuJoCo world has it; the goal its station gave;
 * what moves by itself, the cases other worlds hold within its reach and the
 * people walking near it, as the hub sent them to the arm for each 32 ms of
 * the time the judge gives a job, whenever the rules arm finished; and how
 * hard it is.
 */
type Cell = {
  origin: {
    floor: { preset: string } | { seed: number };
    queue: string[];
    build: number;
    arm: string;
    time: number;
  };
  job: { start: number; step: number };
  picked: Point | null;
  arm: Pick<Reading, 'joints' | 'speeds' | 'vacuum' | 'holding'> & {
    drive: Drive;
  };
  world: {
    obstacles: Obstacle[];
    pallets: Box[];
    belts: Box[];
    cases: Case[];
  };
  goal: Goal;
  moving: { others: Placement[]; walkers: Walking[] }[];
  difficulty: Difficulty;
};

export type { Case, Cell, Difficulty };
