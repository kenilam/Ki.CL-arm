import {
  forward,
  type Point,
  solve,
} from 'arm/trial/home/workspace/context/kinematics';

const reaches = (point: Point, facing: number) => {
  const reached = forward(solve(point, 0, facing));

  return (
    Math.hypot(reached.x - point.x, reached.y - point.y, reached.z - point.z) <
    0.01
  );
};

export { reaches };
