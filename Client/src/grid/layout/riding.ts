import type { Point } from 'arm/protocol';

import type { Belt, Vector } from './types';

/** Whether a case lies on a belt: resting on its surface, within its width. */
const riding = ({
  belt,
  one,
}: {
  belt: Belt;
  one: { at: Point; size: Vector };
}) => {
  const sideways =
    one.at.x * Math.cos(belt.heading - Math.PI / 2) +
    one.at.z * Math.sin(belt.heading - Math.PI / 2);

  return (
    Math.abs(one.at.y - one.size[1] / 2 - belt.height) < 0.01 &&
    Math.abs(sideways - belt.lateral) < belt.width / 2
  );
};

export { riding };
