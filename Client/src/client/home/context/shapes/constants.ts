// The shapes an obstacle can take, and the size each starts at, in metres: width, height and depth. Each collides as the box round it.
const SHAPES = {
  block: [0.6, 0.6, 0.6],
  post: [0.15, 2, 0.15],
  cone: [0.4, 0.7, 0.4],
  wall: [2, 1.2, 0.15],
} as const;

type Shape = keyof typeof SHAPES;

// What a shape dragged from the panel carries to the floor: its shape and size, as JSON.
const DROP_TYPE = 'application/x-kicl-arm-obstacle';

export { DROP_TYPE, SHAPES, type Shape };
