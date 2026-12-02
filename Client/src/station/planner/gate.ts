import type { Move } from 'arm/station/spec';

/** The gate a belt move waits at. */
const gate = (move: Move) => {
  return `${move.to}-${move.id}`;
};

export { gate };
