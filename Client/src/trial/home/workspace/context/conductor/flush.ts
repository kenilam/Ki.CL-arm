import type { Conductor } from './state';

const flush = (conductor: Conductor) => {
  const events = conductor.outbox;

  conductor.outbox = [];

  return events;
};

export { flush };
