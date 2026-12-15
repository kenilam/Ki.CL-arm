import type { Point } from 'arm/protocol';
import { THREE } from 'arm/three';

import { middle } from './middle';
import { nearest } from './nearest';

type Props = {
  phi: number;
  points: Point[];
  insets: { below: number; border: number; cover: number };
  size: { height: number; width: number };
  theta: number;
  view: THREE.PerspectiveCamera;
};

// Where the view aims, turned by `phi` and `theta`, and how far back it stands, for every point to fit the room the panel leaves, as near as it can and in its middle (D220). In the view's own axes each edge of the room is a plane through it: the corners nearest the edges fix how far back it stands, as far as the tighter of the room's width and height needs, and at that depth the pair of corners that needs the widest view either side of the middle fixes where it stands across, and up and down. It aims at the depth of the points' middle, or where its middle meets the floor if that comes first, as it does on a floor seen from above, which looks larger near the view.
const aim = ({ insets, phi, points, size, theta, view }: Props) => {
  const forward = new THREE.Vector3()
    .setFromSphericalCoords(1, phi, theta)
    .negate();
  const right = new THREE.Vector3().crossVectors(forward, view.up).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward);
  const slope = Math.tan(THREE.MathUtils.degToRad(view.fov / 2)) / size.height;
  const tall =
    slope * Math.max(1, size.height - insets.below - 2 * insets.border);
  const wide =
    slope *
    Math.max(1, size.width - Math.abs(insets.cover) - 2 * insets.border);
  const vectors = points.map(({ x, y, z }) => {
    return new THREE.Vector3(x, y, z);
  });
  const depths = vectors.map((point) => {
    return point.dot(forward);
  });
  const stand = Math.min(
    nearest({ axis: right, depths, points: vectors, slope: wide }),
    nearest({ axis: up, depths, points: vectors, slope: tall })
  );
  const from = new THREE.Vector3()
    .addScaledVector(
      right,
      middle({ axis: right, depths, points: vectors, stand })
    )
    .addScaledVector(up, middle({ axis: up, depths, points: vectors, stand }))
    .addScaledVector(forward, stand);
  const centre = new THREE.Box3()
    .setFromPoints(vectors)
    .getCenter(new THREE.Vector3());
  const radius = Math.min(
    centre.dot(forward) - stand,
    forward.y < 0 ? from.y / -forward.y : Infinity
  );

  return { at: from.addScaledVector(forward, radius), radius };
};

export { aim };
