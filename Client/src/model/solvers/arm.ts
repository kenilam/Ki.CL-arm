import type { Description } from 'arm/model/description';
import * as joints from 'arm/model/description/joints';
import type { Asked } from 'arm/model/solvers';

// A rectangular pad lines up the same turned half a turn either way.
const quarter = (angle: number) => {
  return angle - Math.PI * Math.round(angle / Math.PI);
};

const lengths = ({ description }: { description: Description }) => {
  const origin = (name: string) => {
    const joint = description.joints.find((candidate) => {
      return candidate.name === name;
    });

    if (!joint) {
      throw new Error(`The arm solver needs a joint named ${name}`);
    }

    return joint.origin.xyz;
  };

  return {
    base: origin('yaw')[2] + origin('shoulder')[2],
    upper: origin('elbow')[0],
    fore: origin('wrist')[0],
    hand: description.tool.xyz[0],
  };
};

const solve = ({ description, target: { at, facing } }: Asked) => {
  const link = lengths({ description });
  const { floor, min, slack } = description.reach;
  const radius = Math.hypot(at.x, at.z);
  const height = at.y + link.hand - link.base;

  if (
    radius < min ||
    at.y < floor ||
    Math.hypot(radius, height) > link.upper + link.fore - slack
  ) {
    return null;
  }

  const yaw = Math.atan2(at.x, at.z);
  const elbow = Math.acos(
    (radius ** 2 + height ** 2 - link.upper ** 2 - link.fore ** 2) /
      (2 * link.upper * link.fore)
  );
  const shoulder =
    Math.atan2(height, radius) +
    Math.atan2(
      link.fore * Math.sin(elbow),
      link.upper + link.fore * Math.cos(elbow)
    );
  const values = [
    yaw,
    shoulder,
    elbow,
    -Math.PI / 2 - shoulder + elbow,
    quarter(facing - yaw),
  ];

  return joints.within({ description, values }) ? values : null;
};

export { lengths, solve };
