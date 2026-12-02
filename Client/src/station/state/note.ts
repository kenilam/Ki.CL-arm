import type { Level } from 'arm/station/events';

import { say } from './say';
import type { Station } from './station';

const note = (
  station: Station,
  text: string,
  level: Level,
  detail?: string
) => {
  return say(station, { type: 'note', text, level, detail });
};

export { note };
