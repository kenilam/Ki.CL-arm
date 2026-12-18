import type { Drive } from 'arm/controller/servo';
import type { Goal, Reading } from 'arm/policy';
import type { Box, Obstacle, Placement, Point, Walking } from 'arm/protocol';

/** A case as the arm's world has it: its sizes along its own axes, its centre and its turn, its mass in kilograms, and how fast it moves and spins, in metres and radians a second about the arm's axes. */
type Case = Placement & { mass: number; velocity: Point; spin: Point };

/**
 * One job's start, for training to practise (D303), in the arm's own frame:
 * where it came from, so it can be played again (the floor's preset, the
 * queue its build took, which build of it, the arm and the floor time in
 * seconds); the arm as the policy reads it, with its motors' state; what
 * stands round it as its MuJoCo world has it; the goal its station gave; and
 * what moves by itself, the cases other worlds hold within its reach and the
 * people walking near it, as the hub sent them to the arm for each 32 ms of
 * the time the judge gives a job, whenever the rules arm finished.
 */
type Cell = {
  origin: {
    floor: string;
    queue: string[];
    build: number;
    arm: string;
    time: number;
  };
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
};

export type { Case, Cell };
