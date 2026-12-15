import type { Point } from 'arm/trial/home/workspace/context/kinematics';
import type {
  Case,
  Extent,
  World,
} from 'arm/trial/home/workspace/context/spec';

type Spot = { at: Point; turned: boolean; buries: string[] };

type Search = {
  state: World;
  own: Case;
  boxes: Extent[];
  loaded: Extent[];
  solids: Extent[];
  levels: number[];
  reserved: string[];
};

type Ranked = Spot & { rank: number[] };

export type { Ranked, Search, Spot };
