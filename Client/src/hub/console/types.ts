import type { Inbound, Outbound } from 'arm/hub/worker';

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

/** What the console keeps: where the floor runs, and what it holds while there's nowhere to send it or a move is under way (D198). */
type Kept = {
  platform: Platform;
  side: ReturnType<typeof sides.create>;
  tell: (batch: Outbound[]) => void;
  thread: Thread | null;
  socket: WebSocket | null;
  waiting: Inbound[];
};

export type { Kept, Platform, Side, Thread };
