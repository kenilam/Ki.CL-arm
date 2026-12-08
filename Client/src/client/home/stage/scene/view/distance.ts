import { THREE } from 'arm/three';

// How far back the view stands for a circle of `radius` to fit the narrower of its two angles, across the room the panel leaves.
const distance = ({
  cover,
  radius,
  size,
  view,
}: {
  cover: number;
  radius: number;
  size: { height: number; width: number };
  view: THREE.PerspectiveCamera;
}) => {
  const half = THREE.MathUtils.degToRad(view.fov / 2);
  const across = Math.atan(
    (Math.tan(half) * Math.max(1, size.width - Math.abs(cover))) / size.height
  );

  return radius / Math.sin(Math.min(half, across));
};

export { distance };
