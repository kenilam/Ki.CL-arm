import type { Outbound } from 'arm/hub';

import type { named } from 'arm/client/home/context/value/named';

type Sent = Pick<
  Parameters<typeof named>[0],
  'obstacles' | 'outbound' | 'stations' | 'structure' | 'targets'
>;

type Messages = { [K in Outbound['type']]: Extract<Outbound, { type: K }> };

type Handlers = {
  [K in keyof Messages]?: (floor: Sent, message: Messages[K]) => Sent;
};

// The floor as the hub has sent it, read from the same messages the slices read: a note can come in the same batch as the change it names, before the page draws that change.
const HANDLERS: Handlers = {
  board: (floor, { targets }) => {
    return { ...floor, targets };
  },
  obstacles: (floor, { boxes }) => {
    return { ...floor, obstacles: boxes };
  },
  layouts: (floor, { stations, structure }) => {
    return { ...floor, stations, structure };
  },
  event: (floor, { arm, event }) => {
    return event.type === 'pallet'
      ? {
          ...floor,
          outbound: {
            ...floor.outbound,
            [arm]: [...(floor.outbound[arm] ?? []), event.at],
          },
        }
      : floor;
  },
};

const sent = <K extends keyof Messages>(
  floor: Sent,
  message: Messages[K] & { type: K }
) => {
  return HANDLERS[message.type]?.(floor, message) ?? floor;
};

export { sent };
