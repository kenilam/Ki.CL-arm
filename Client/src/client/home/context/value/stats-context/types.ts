import type { Outbound } from 'arm/hub';

/** What the readout shows (D186): the hub's last report, the pace and load of the last minute, the memory at a point every 5 s since the page opened, and the page's frames: the times of the last 240, the rate over the last second with its mean frame time, and the lows. */
type Readout = {
  floor: Extract<Outbound, { type: 'stats' }> | null;
  pace: (number | null)[];
  load: number[];
  memory: number[];
  frames: number[];
  rate: number;
  frame: number;
  lows: { one: number; tenth: number };
};

export type { Readout };
