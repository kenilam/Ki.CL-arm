// The shapes an obstacle can take, and the size each starts at, in metres: width, height and depth. A cone is round, so its width and depth are both its diameter. Each collides as its box.
const SHAPES = {
  block: [0.6, 0.6, 0.6],
  post: [0.15, 2, 0.15],
  cone: [0.4, 0.7, 0.4],
  wall: [2, 1.2, 0.15],
} as const;

type Shape = keyof typeof SHAPES;

// Width, height and depth, in metres.
type Size = [number, number, number];

// What a shape dragged from the panel carries to the floor: its shape and size, as JSON.
const DROP_TYPE = 'application/x-kicl-arm-obstacle';

export { DROP_TYPE, SHAPES, type Shape, type Size };
