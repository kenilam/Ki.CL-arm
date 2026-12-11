import type { Command } from './commands';
import type { Placement, Solids, Walking } from './geometry';
import type { Report } from './reports';

/** One arm's controller as its station sees it, beside it on the station's own thread. */
type Link = {
  arm: string;
  send: (command: Command) => void;
  /** Runs the arm's world on by `steps` steps, settling once the arm has answered with its reports for them. */
  tick: (steps: number) => Promise<void>;
  solids: (solids: Solids) => void;
  /** Shows `cases`, which other worlds hold, in the arm's world as bodies moved by hand, keeping spares for `room` of them at once (D178). */
  others: (cases: Placement[], room: number) => void;
  /** Stands the people walking within the arm's reach in its world, each carried along its velocity every step until the next say (D188). */
  walkers: (walkers: Walking[]) => void;
  /** The cases of the arm's world that moved or turned past `SHIFT` since they were last said, and any it hasn't said yet. */
  moved: () => Placement[];
  listen: (handler: (report: Report) => void) => () => void;
  close: () => void;
};

export type { Link };
