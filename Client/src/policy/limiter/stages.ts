import * as arm from 'arm/model/arm';
import * as chain from 'arm/model/description/chain';
import { NUMBERS } from 'arm/policy/numbers';

const SECONDS = NUMBERS.steps * NUMBERS.tick;

/** Each moving joint's limits, a continuous joint's at either infinity, so its braking never holds it. */
const JOINTS = NUMBERS.joints
  .filter(({ type }) => {
    return type !== 'fixed';
  })
  .map(({ name, limit }) => {
    if (!limit) {
      throw new Error(`${name} has no top speed`);
    }

    return {
      lower: limit.lower ?? -Infinity,
      upper: limit.upper ?? Infinity,
      move: limit.velocity * SECONDS,
      most: limit.acceleration * SECONDS ** 2,
      acceleration: limit.acceleration,
    };
  });

const clamp = (value: number, [low, high]: number[]) => {
  return Math.min(Math.max(value, low), high);
};

/** The most a joint at `acceleration` can move in a tick with `left` before its limit and still stop before it, braking at that acceleration from the next tick. */
const reach = (acceleration: number, left: number) => {
  const turn = acceleration * SECONDS;

  return (
    (-turn + Math.sqrt(turn ** 2 + 2 * acceleration * Math.max(left, 0))) *
    SECONDS
  );
};

const pad = (values: number[]) => {
  return chain.pad({ description: arm.MODEL, values });
};

/**
 * The limiter's rules in their order (D273, D291), each joint's change in
 * radians a tick: what the policy asks, held to the changes in speed the
 * joint's acceleration allows (`allowed`), then to what it can shed before its limits (`room`),
 * the whole step shrunk to the pad's top speed by forward kinematics, and
 * last the target kept within the band round the measured angle (D290).
 */
const stages = ({
  action,
  target,
  change,
  joints,
  slow,
}: {
  action: number[];
  target: number[];
  change: number[];
  joints: number[];
  slow: boolean;
}) => {
  const asked = JOINTS.map(({ move }, index) => {
    return action[index] * move;
  });
  const allowed = JOINTS.map(({ most }, index) => {
    return [change[index] - most, change[index] + most];
  });
  const accelerated = asked.map((value, index) => {
    return clamp(value, allowed[index]);
  });
  const room = JOINTS.map(({ lower, upper, acceleration }, index) => {
    return [
      -reach(acceleration, target[index] - lower),
      reach(acceleration, upper - target[index]),
    ];
  });
  const braked = accelerated.map((value, index) => {
    return clamp(value, room[index]);
  });
  const [from, to] = [
    target,
    target.map((value, index) => {
      return value + braked[index];
    }),
  ].map(pad);
  const travel = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
  const top = (slow ? NUMBERS.speed.manual : NUMBERS.speed.fast) * SECONDS;
  const scale = travel > top ? top / travel : 1;
  const sent = braked.map((value, index) => {
    return target[index] + value * scale;
  });
  const band = JOINTS.map(({ move }, index) => {
    return [
      joints[index] - NUMBERS.band * move,
      joints[index] + NUMBERS.band * move,
    ];
  });
  const next = sent.map((value, index) => {
    return clamp(value, band[index]);
  });

  return {
    asked,
    allowed,
    accelerated,
    room,
    braked,
    travel,
    top,
    sent,
    band,
    next,
  };
};

export { stages };
