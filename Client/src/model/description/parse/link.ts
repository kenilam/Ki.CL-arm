import type { Element } from './joint';
import * as shape from './shape';
import * as visual from './visual';

type Read = Element & { collision?: shape.Read[]; visual?: visual.Read[] };

const read = ({
  link,
  materials,
}: {
  link: Read;
  materials: visual.Material[];
}) => {
  return {
    name: link.name ?? '',
    collision: (link.collision ?? []).map(shape.read),
    visual: (link.visual ?? []).map((one) => {
      return visual.read({ materials, visual: one });
    }),
  };
};

export { read };
export type { Read };
