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

type Description = {
  id: string;
  links: string[];
  joints: Joint[];
  tool: { link: string; xyz: Vector };
  solver: string;
};

const movable = ({ joints }: Pick<Description, 'joints'>) => {
  return joints.filter(({ type }) => {
    return type !== 'fixed';
  });
};

export { movable };
export type { Description, Joint, Vector };
