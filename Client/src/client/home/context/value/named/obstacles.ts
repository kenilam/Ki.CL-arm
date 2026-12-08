import { shapeOf } from 'arm/client/home/shapes';

import type { Naming } from './types';

// Each obstacle by its shape and its place in the list; null once any is gone.
const obstacles = ({
  ids,
  number,
  room,
}: Omit<Naming, 'arm'> & { ids: string[] }) => {
  const found = ids.flatMap((id) => {
    const box = room.obstacles.find((one) => {
      return one.id === id;
    });
    const index = number.obstacle(id);

    return box && index ? [{ shape: shapeOf(box), index }] : [];
  });

  return found.length === ids.length ? found : null;
};

export { obstacles };
