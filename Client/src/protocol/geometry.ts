type Point = { x: number; y: number; z: number };

/**
 * A box by its lowest and highest corners, square to the cell. An obstacle
 * may be turned: `yaw` turns it about its own upright centre line, the way
 * `rotation.y` turns, and `min` and `max` are its corners before the turn.
 */
type Box = { id: string; min: Point; max: Point; yaw?: number };

/** Where the pad is sent: a position and the heading it faces, in the arm's own frame. */
type Pose = { at: Point; facing: number };

type Shape = 'block' | 'post' | 'cone' | 'wall';

type Obstacle = Box & { shape: Shape };

/**
 * What stands round an arm, in its own frame, for its world: the obstacles,
 * the pallets and belts in reach, and the cases its station has in the cell
 * and in the grip, each with its mass in kilograms.
 */
type Solids = {
  obstacles: Obstacle[];
  pallets: Box[];
  belts: Box[];
  cases: (Box & { mass: number })[];
};

export type { Box, Obstacle, Point, Pose, Shape, Solids };
