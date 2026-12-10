import type { Command } from './commands';
import type { Solids } from './geometry';
import type { Report } from './reports';

/**
 * One arm from the hub's side of the wire, whatever carries it: a worker on
 * this page, a socket to a controller box on the shop floor. The hub keeps
 * one per arm and never sees the difference.
 */
type Link = {
  arm: string;
  /** What carries the arm, for whoever asks: `worker` on this page, or the address of the socket. */
  where: string;
  send: (command: Command) => void;
  /** Runs the arm's world on by `steps` steps, settling once the arm has answered with its reports for them. */
  tick: (steps: number) => Promise<void>;
  solids: (solids: Solids) => void;
  listen: (handler: (report: Report) => void) => () => void;
  close: () => void;
};

export type { Link };
