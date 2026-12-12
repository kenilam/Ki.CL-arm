import type { Arm } from 'arm/controller/state';

/** A protective stop (D176): the arm holds and its motors brake, and it says why once they rest. One for a walker waits for the sensors to read clear of walkers (D188). */
const protect = (arm: Arm, cause: Arm['cause'], seen: string[]) => {
  arm.state = 'held';
  arm.cause = cause;
  arm.stopping = seen;
  arm.yielding = seen.some((id) => {
    return arm.world.walking.has(id);
  })
    ? 0
    : null;
};

export { protect };
