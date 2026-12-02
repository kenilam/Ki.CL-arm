type Vector = [number, number, number];

type Joint = {
  name: string;
  type: 'revolute' | 'continuous' | 'fixed';
  parent: string;
  child: string;
  origin: { xyz: Vector; rpy: Vector };
  axis: Vector;
  limit?: { lower?: number; upper?: number; velocity: number };
};

type Shape = { origin: { xyz: Vector; rpy: Vector } } & (
  | { type: 'box'; size: Vector }
  | { type: 'cylinder'; radius: number; length: number }
);

type Sensor = {
  id: string;
  link: string;
  position: Vector;
  direction: Vector;
};

type Description = {
  id: string;
  links: { name: string; collision: Shape[] }[];
  joints: Joint[];
  tool: {
    link: string;
    xyz: Vector;
    normal: Vector;
    across: Vector;
    symmetry: number;
  };
  solver: string;
  reach: { floor: number; min: number; slack: number };
  rest: Vector;
  sensors: Sensor[];
};

const movable = ({ joints }: Pick<Description, 'joints'>) => {
  return joints.filter(({ type }) => {
    return type !== 'fixed';
  });
};

const within = (description: Description, values: number[]) => {
  return movable(description).every(({ limit }, index) => {
    const value = values[index];

    return (
      Number.isFinite(value) &&
      (limit?.lower === undefined || value >= limit.lower - 1e-9) &&
      (limit?.upper === undefined || value <= limit.upper + 1e-9)
    );
  });
};

export { movable, within };
export type { Description, Joint, Sensor, Shape, Vector };
