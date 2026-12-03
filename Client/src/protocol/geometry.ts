type Point = { x: number; y: number; z: number };

/**
 * A box by its lowest and highest corners, square to the cell. An obstacle
 * may be turned: `yaw` turns it about its own upright centre line, the way
 * `rotation.y` turns, and `min` and `max` are its corners before the turn.
 */
type Box = { id: string; min: Point; max: Point; yaw?: number };

/** Where the pad is sent: a position and the heading it faces, in the arm's own frame. */
type Pose = { at: Point; facing: number };

export type { Box, Point, Pose };
