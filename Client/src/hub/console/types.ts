import type { Frame, Inbound, Outbound } from 'arm/hub/worker';

import type * as sides from './side';

/** The hub's thread on the page, as the console started it. */
type Thread = { post: (message: Inbound) => void; stop: () => void };

/** Where the floor runs, and the close code that ended the last remote floor or attempt, null until one has (D203). */
type Side = {
  on: 'local' | 'starting' | 'moving' | 'remote';
  closed: number | null;
};

/** How the console reaches each side on its platform (D197): a hub thread of its own, which hands what it posts to `heard`, and the socket of the floor `id` on the runner. */
type Platform = {
  start: (heard: (batch: Outbound[]) => void) => Thread;
  open: (id: string) => WebSocket;
};

/**
 * What the console keeps: where the floor runs, and what it holds while
 * there's nowhere to send it or a move is under way (D198). For a floor on
 * the runner, how many messages it sent on the socket, the newest copy of
 * the floor with how many of them the runner had heard, and what it sent
 * after that, to send again after a drop (D202, D206), with the newest
 * frame of what moves, by what it's the newest of (D207).
 */
type Kept = {
  platform: Platform;
  side: ReturnType<typeof sides.create>;
  tell: (batch: Outbound[]) => void;
  thread: Thread | null;
  socket: WebSocket | null;
  waiting: Inbound[];
  sent: number;
  copy: Omit<Extract<Outbound, { type: 'copy' }>, 'type'> | null;
  resend: Inbound[];
  frames: Map<string, Frame>;
};

export type { Kept, Platform, Side, Thread };
