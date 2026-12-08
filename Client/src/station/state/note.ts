import type { Key, Level, Values } from 'arm/station/events';

import { say } from './say';
import type { Station } from './station';

const note = (station: Station, key: Key, level: Level, values?: Values) => {
  return say(station, { type: 'note', key, level, values });
};

export { note };
