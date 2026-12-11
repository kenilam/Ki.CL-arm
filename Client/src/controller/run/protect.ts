import type { Arm } from 'arm/controller/state';

/** A protective stop (D176): the arm holds and its motors brake, and it says why once they rest. */
const protect = (arm: Arm, cause: Arm['cause'], seen: string[]) => {
  arm.state = 'held';
  arm.cause = cause;
  arm.stopping = seen;
};

export { protect };
