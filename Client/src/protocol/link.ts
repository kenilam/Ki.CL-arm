import type { Command } from './commands';
import type { Solids } from './geometry';
import type { Report } from './reports';

/** One arm's controller as its station sees it: in a worker on this page, or on this thread for tests. */
type Link = {
  arm: string;
  send: (command: Command) => void;
  /** Runs the arm's world on by `steps` steps, settling once the arm has answered with its reports for them. */
  tick: (steps: number) => Promise<void>;
  solids: (solids: Solids) => void;
  listen: (handler: (report: Report) => void) => () => void;
  close: () => void;
};

export type { Link };
