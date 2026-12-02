import type { Event } from 'arm/station/events';

import type { Station } from './station';

const say = (station: Station, event: Event) => {
  return station.events.push(event);
};

export { say };
