import { THREE } from 'arm/three';

// Whether every point is on the screen, in the room the panel leaves beside the floor (D167).
const inView = ({
  camera,
  cover,
  points,
  width,
}: {
  camera: THREE.Camera;
  cover: number;
  points: { x: number; y: number; z: number }[];
  width: number;
}) => {
  const covered = (2 * Math.abs(cover)) / width;
  const left = cover < 0 ? -1 + covered : -1;
  const right = cover > 0 ? 1 - covered : 1;

  return points.every(({ x, y, z }) => {
    const point = new THREE.Vector3(x, y, z).project(camera);

    return (
      point.z < 1 &&
      point.x >= left &&
      point.x <= right &&
      Math.abs(point.y) <= 1
    );
  });
};

export { inView };
