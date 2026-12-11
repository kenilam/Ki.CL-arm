import { still } from './still';
import { shelf } from './shelf';
import type { World } from './types';

/** Takes the case on geom `geom` out of the world: its body lets go of the pad and waits on the shelf, gravity off, for the next case (D184). */
const stow = ({ world, geom }: { world: World; geom: number }) => {
  const { model, data, cases, parked } = world;
  const { body, weld } = cases.get(geom)!;

  data.eq_active[weld] = 0;
  model.body_gravcomp[body] = 1;
  still({ world, body, centre: shelf(body) });
  cases.delete(geom);
  parked.push({ geom, body, weld });
};

export { stow };
