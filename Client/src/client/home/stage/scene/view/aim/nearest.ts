import type { THREE } from 'arm/three';

type Props = {
  axis: THREE.Vector3;
  depths: number[];
  points: THREE.Vector3[];
  slope: number;
};

// The farthest forward the view can stand for every point to lie between the room's two edges along `axis`, each a plane through the view that rises `slope` for every unit forward.
const nearest = ({ axis, depths, points, slope }: Props) => {
  const lows = points.map((point, i) => {
    return point.dot(axis) - slope * depths[i];
  });
  const highs = points.map((point, i) => {
    return point.dot(axis) + slope * depths[i];
  });

  return (Math.min(...highs) - Math.max(...lows)) / (2 * slope);
};

export { nearest };
