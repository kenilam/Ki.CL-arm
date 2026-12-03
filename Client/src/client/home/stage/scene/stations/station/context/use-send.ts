import type { Fiber } from 'arm/three';
import type { Case } from 'arm/station/spec';

import { useFloorContext } from 'arm/client/home/context';

import { DRAG } from 'arm/client/home/stage/scene/context';

// A click adds the case to its pallet's queue; the arm that works that pallet takes it from there (D68).
const useSend = ({ id }: Pick<Case, 'id'>) => {
  const { hub, targets } = useFloorContext();
  const target = targets.find((one) => {
    return one.cases.some((own) => {
      return own.id === id;
    });
  });

  return {
    send: (event: Fiber.ThreeEvent<MouseEvent>) => {
      event.stopPropagation();

      // A drag to turn the view that ends on a case isn't a click on it.
      if (event.delta > DRAG || !target || target.queue.includes(id)) {
        return;
      }

      hub?.send({ type: 'plan', id: target.id, queue: [...target.queue, id] });
    },
    hover: (event: Fiber.ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      document.body.style.cursor = target ? 'pointer' : 'default';
    },
    leave: () => {
      document.body.style.cursor = '';
    },
  };
};

export { useSend };
