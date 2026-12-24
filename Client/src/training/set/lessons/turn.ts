import { axes, type Goal, heading } from 'arm/policy';
import type { Placement } from 'arm/protocol';

const QUARTER = Math.PI / 2;

/** The least a case turns about the vertical to lie as its spot has it, a half turn over being the same and a quarter turn where its sides are named the other way round. */
const turn = ({
  held,
  spot,
}: {
  held: Placement;
  spot: NonNullable<Goal['spot']>;
}) => {
  const swapped =
    Math.abs(held.size[0] - spot.size[0]) >
    Math.abs(held.size[0] - spot.size[2]);
  const left =
    spot.yaw + (swapped ? QUARTER : 0) - heading(axes(held.quaternion)[0]);

  return left - Math.round(left / Math.PI) * Math.PI;
};

export { turn };
