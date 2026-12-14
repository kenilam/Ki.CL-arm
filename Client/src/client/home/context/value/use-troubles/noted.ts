import type { Key } from 'arm/station/events';

// The states of two notes each, by the note that opens or closes them: a belt's stop, and a unit standing by beyond the cap (D187).
const NOTED: Partial<Record<Key, { id: string; open: boolean }>> = {
  belt_stopped: { id: 'belt', open: true },
  belt_running: { id: 'belt', open: false },
  standby: { id: 'standby', open: true },
  resumed: { id: 'standby', open: false },
};

export { NOTED };
