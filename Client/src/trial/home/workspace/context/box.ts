type Vector = [number, number, number];

type Box = {
  id: string;
  mass: number;
  position: Vector;
  size: Vector;
  yaw: number;
};

export type { Box, Vector };
