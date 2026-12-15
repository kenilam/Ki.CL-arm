import { Fiber, THREE } from 'arm/three';

const FOV = 42;
const HALF = THREE.MathUtils.degToRad(FOV / 2);

// Once the view is taller than it is wide, the vertical angle opens so the horizontal one stays a square view's.
const useFov = () => {
  const { height, width } = Fiber.useThree((state) => {
    return state.size;
  });
  const aspect = width / Math.max(height, 1);

  return aspect >= 1
    ? FOV
    : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(HALF) / aspect));
};

export { useFov };
