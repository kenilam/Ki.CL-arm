type Vector = [number, number, number];

type Joint = {
  name: string;
  type: 'revolute' | 'continuous' | 'fixed';
  parent: string;
  child: string;
  origin: { xyz: Vector; rpy: Vector };
  axis: Vector;
  limit?: {
    lower?: number;
    upper?: number;
    velocity: number;
    acceleration: number;
  };
};

type Shape = { origin: Joint['origin'] } & (
  | { type: 'box'; size: Vector }
  | { type: 'cylinder'; radius: number; length: number }
  | { type: 'sphere'; radius: number }
);

type Visual = Shape & { color: [number, number, number, number] };

type Sensor = {
  id: string;
  link: string;
  position: Vector;
  direction: Vector;
};

type Description = {
  id: string;
  links: { name: string; collision: Shape[]; visual: Visual[] }[];
  joints: Joint[];
  tool: {
    link: string;
    xyz: Vector;
    normal: Vector;
    across: Vector;
    symmetry: number;
    draw: number;
  };
  solver: string;
  reach: { floor: number; min: number; slack: number };
  rest: Vector;
  sensors: Sensor[];
};

export type { Description, Joint, Sensor, Shape, Vector, Visual };
