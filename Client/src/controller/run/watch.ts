import { type Arm, say } from 'arm/controller/state';

/** Anything the sensors last saw that the plan didn't know of holds the arm. */
const watch = (arm: Arm) => {
  const known = new Set(arm.plan?.known);
  const seen = new Set(
    arm.sight.flatMap(({ seen }) => {
      return seen.filter((id) => {
        return !known.has(id);
      });
    })
  );

  if (seen.size) {
    arm.state = 'held';
    arm.cause = 'sensor';
    say(arm, { type: 'held', arm: arm.id, cause: 'sensor', seen: [...seen] });
  }
};

export { watch };
