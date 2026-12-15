import type { Conductor } from './state';
import type { Event } from './types';

const emit = (conductor: Conductor, event: Event) => {
  return conductor.outbox.push(event);
};

export { emit };
