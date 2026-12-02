import type { Visual } from 'arm/model/description';

import type { Element } from './joint';
import * as shape from './shape';

type Read = shape.Read & { material?: Element };

type Material = { name?: string; color?: Element };

const color = (rgba = '0.5 0.5 0.5 1'): Visual['color'] => {
  const [r, g, b, a] = rgba.trim().split(/\s+/).map(Number);

  return [r, g, b, a];
};

const read = ({
  materials,
  visual,
}: {
  materials: Material[];
  visual: Read;
}): Visual => {
  const named = materials.find(({ name }) => {
    return name === visual.material?.name;
  });

  return { ...shape.read(visual), color: color(named?.color?.rgba) };
};

export { read };
export type { Material, Read };
