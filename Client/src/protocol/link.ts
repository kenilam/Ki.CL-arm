import type { Command } from './commands';
import type { Placement, Solids } from './geometry';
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
  /** The cases of the arm's world that moved or turned past `SHIFT` since they were last said, and any it hasn't said yet. */
  moved: () => Placement[];
  listen: (handler: (report: Report) => void) => () => void;
  close: () => void;
};

export type { Link };
