type Point = { x: number; y: number; z: number };

/**
 * A box by its lowest and highest corners, square to the cell. An obstacle
 * may be turned: `yaw` turns it about its own upright centre line, the way
 * `rotation.y` turns, and `min` and `max` are its corners before the turn.
 */
type Box = { id: string; min: Point; max: Point; yaw?: number };

/** Where the pad is sent: a position and the heading it faces, in the arm's own frame. */
type Pose = { at: Point; facing: number };

/** A turn, as three.js and MuJoCo keep one. */
type Quaternion = { x: number; y: number; z: number; w: number };

/** A case as it stands, by its sizes along its own axes, its centre and its turn, in an arm's frame. */
type Placement = {
  id: string;
  size: [number, number, number];
  at: Point;
  quaternion: Quaternion;
};

/** Where a case is to be set down: its centre, its sizes along the arm's axes and its turn about the vertical, level. */
type Spot = { at: Point; size: [number, number, number]; yaw: number };

type Shape = 'block' | 'post' | 'cone' | 'wall' | 'walker';

type Obstacle = Box & { shape: Shape };

/** A person walking the floor near an arm, in its frame: where they stand, how tall they are in metres and how fast they walk, in metres a second along each axis (D188). */
type Walking = {
  id: string;
  at: { x: number; z: number };
  height: number;
  velocity: { x: number; z: number };
};

/**
 * What stands round an arm, in its own frame, for its world: the obstacles,
 * the pallets and belts in reach, and the cases its station has in the cell
 * and in the grip, each with its mass in kilograms. A case propped on an
 * edge is built at its own sizes and turn, inside the box round it.
 */
type Solids = {
  obstacles: Obstacle[];
  pallets: Box[];
  belts: Box[];
  cases: (Box & {
    mass: number;
    propped?: Pick<Placement, 'size' | 'quaternion'>;
  })[];
};

export type {
  Box,
  Obstacle,
  Placement,
  Point,
  Pose,
  Quaternion,
  Shape,
  Solids,
  Spot,
  Walking,
};
