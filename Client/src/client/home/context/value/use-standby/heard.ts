import type { Machine, Outbound } from 'arm/hub';
import { SHED } from 'arm/hub/worker/constants';
import type { Key } from 'arm/station/events';

type Kept = { machines: Machine[]; standing: Set<string> };

/** The notes that open and close an arm's standby (D187, D222). */
const OPENS: Partial<Record<Key, boolean>> = { standby: true, resumed: false };

const none = (): Kept => {
  return { machines: [], standing: new Set() };
};

// What says why units stand by (D213): our machine over the seconds the cap drops on, and the arms whose standby is open (D222). Every hub thread starts with none waiting.
const heard = (kept: Kept, message: Outbound): Kept => {
  if (message.type === 'built') {
    return none();
  }

  if (message.type === 'stats') {
    return message.machine
      ? { ...kept, machines: [...kept.machines, message.machine].slice(-SHED) }
      : kept;
  }

  if (message.type !== 'event' || message.event.type !== 'note') {
    return kept;
  }

  const open = OPENS[message.event.key];

  if (open === undefined) {
    return kept;
  }

  const standing = new Set(kept.standing);

  if (open) {
    standing.add(message.arm);
  } else {
    standing.delete(message.arm);
  }

  return { ...kept, standing };
};

export { heard, none };
