import { THREE } from 'arm/three';

import type { Box } from 'arm/protocol';

import { hidden } from './hidden';

// How far apart the headings tried are, and how many each way: every 15 degrees, half a turn each way.
const STEP = Math.PI / 12;
const STEPS = 12;

// The heading closest to `offset`'s, trying both ways round, from which the fewest of the obstacle's sight points are hidden when the view is centred on it at the same height and distance; the first with none hidden wins.
const clearHeading = ({
  view,
  centre,
  offset,
  box,
}: Pick<Parameters<typeof hidden>[0], 'view'> & {
  centre: THREE.Vector3;
  offset: THREE.Spherical;
  box: Box;
}) => {
  const from = new THREE.Spherical().copy(offset);
  let best = { heading: offset.theta, hides: Infinity };

  for (let step = 0; step <= STEPS; step += 1) {
    for (const way of step ? [1, -1] : [0]) {
      from.theta = offset.theta + way * step * STEP;

      const hides = hidden({
        view,
        from: new THREE.Vector3().setFromSpherical(from).add(centre),
        turned: box,
      });

      if (hides < best.hides) {
        best = { heading: from.theta, hides };
      }

      if (!hides) {
        return best.heading;
      }
    }
  }

  return best.heading;
};

export { clearHeading };
