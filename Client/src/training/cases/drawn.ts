import { type Judged, NUMBERS, weigh } from 'arm/policy';
import type { Given } from 'arm/policy/judge';
import type { Point, Quaternion } from 'arm/protocol';
import { turn } from 'arm/training/cases/turn';

const { progress, shift } = NUMBERS.judge;

/** A direction drawn evenly over the sphere. */
const direction = (): Point => {
  const y = 2 * Math.random() - 1;
  const around = 2 * Math.PI * Math.random();
  const flat = Math.sqrt(1 - y * y);

  return { x: flat * Math.cos(around), y, z: flat * Math.sin(around) };
};

/** `pose` a tick ago: moved and turned up to twice a tick's shift, so about half count as still. */
const before = <Pose extends { at: Point; quaternion: Quaternion }>(
  pose: Pose
): Pose => {
  const way = direction();
  const by = 2 * shift.distance * Math.random();

  return {
    ...pose,
    at: {
      x: pose.at.x + way.x * by,
      y: pose.at.y + way.y * by,
      z: pose.at.z + way.z * by,
    },
    quaternion: turn(
      pose.quaternion,
      direction(),
      2 * shift.turn * Math.random()
    ),
  };
};

/**
 * What the judge carried into a sampled record, drawn round its bars: the
 * seconds up to a tenth past the limit, the best set up to 1.4 times the
 * wait ago and from 0 to 2 margins above the distance now, the case gripped
 * up to twice its least size below where it is carried, and the pad and the
 * case a tick ago.
 */
const drawn = (input: Omit<Given, 'judged'>): Judged => {
  const seconds = progress.late * 1.1 * Math.random();
  const holding = input.reading.holding !== null ? input.reading.goal : null;
  const picked = holding
    ? {
        ...holding.at,
        y: holding.at.y - 2 * Math.random() * Math.min(...holding.size),
      }
    : null;
  const { now } = weigh({
    ...input,
    judged: { seconds, best: null, since: 0, picked, last: null },
  });

  return {
    seconds,
    best: now === null ? null : now + 2 * progress.margin * Math.random(),
    since: Math.max(seconds - 1.4 * progress.seconds * Math.random(), 0),
    picked,
    last: {
      pad: before(input.reading.pad),
      goal: input.reading.goal ? before(input.reading.goal) : null,
    },
  };
};

export { drawn };
