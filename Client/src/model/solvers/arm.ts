import { within, type Description } from 'arm/model/description';
import type { Solver } from 'arm/model/solvers';

import { REACH } from 'arm/model/constants';

const quarter = (angle: number) => {
  return angle - Math.PI * Math.round(angle / Math.PI);
};

const lengths = ({ joints, tool }: Description) => {
  const origin = (name: string) => {
    const joint = joints.find((candidate) => {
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
    hand: tool.xyz[0],
  };
};

const arm: Solver = (description, { at, facing }) => {
  const link = lengths(description);
  const radius = Math.hypot(at.x, at.z);
  const height = at.y + link.hand - link.base;
  const reach = link.upper + link.fore - REACH.slack;

  if (
    radius < REACH.min ||
    at.y < REACH.floor ||
    Math.hypot(radius, height) > reach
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

  return within(description, values) ? values : null;
};

export { arm };
