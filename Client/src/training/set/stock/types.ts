type Stock = {
  cases: number;
  pallets: number;
  belts: number;
  boxes: number;
  cones: { radius: number; height: number; count: number }[];
  spares: number;
  walkers: number;
};

export type { Stock };
