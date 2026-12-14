import type { THREE } from 'arm/three';

type Props = {
  axis: THREE.Vector3;
  depths: number[];
  points: THREE.Vector3[];
  stand: number;
};

// Where the view stands along `axis`, `stand` forward, for the points' outermost projections to lie as far either side of its middle: the pair of points that needs the widest view either side fixes it.
const middle = ({ axis, depths, points, stand }: Props) => {
  const seen = points.map((point, i) => {
    return { along: point.dot(axis), far: depths[i] - stand };
  });
  const { one, spread } = seen
    .flatMap((one) => {
      return seen.map((other) => {
        return {
          one,
          spread: (other.along - one.along) / (one.far + other.far),
        };
      });
    })
    .reduce((widest, pair) => {
      return pair.spread > widest.spread ? pair : widest;
    });

  return one.along + spread * one.far;
};

export { middle };
