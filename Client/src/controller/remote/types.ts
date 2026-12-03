import type { Report } from 'arm/protocol';

/** Everything one dialled socket keeps: where it goes, who listens for each arm, what waits to go out, and whether it has opened or been closed for good. */
type Dialled = {
  url: string;
  address: string;
  /** Called on every open after the first. */
  reopened: () => void;
  opened: boolean;
  handlers: Map<string, Set<(report: Report) => void>>;
  commands: Uint8Array[];
  /** Only the last scene per arm is kept while the socket is down. */
  scenes: Map<string, Uint8Array>;
  socket: WebSocket | null;
  retry: ReturnType<typeof setTimeout> | null;
  closed: boolean;
};

export type { Dialled };
