import type { Fiber } from 'arm/three';
import type { Case } from 'arm/station/spec';

import { useHomeContext } from 'arm/client/home/context';

import { DRAG } from 'arm/client/home/stage/scene/constants';

type Group = Fiber.ThreeElements['group'];

const useQueue = ({ id }: Pick<Case, 'id'>) => {
  const { hub, targets } = useHomeContext();
  const target = targets.find((one) => {
    return one.cases.some((spec) => {
      return spec.id === id;
    });
  });

  return {
    highlight: (): 'queued' | 'none' => {
      return targets.some(({ queue }) => {
        return queue.includes(id);
      })
        ? 'queued'
        : 'none';
    },
    onClick: ((event: Fiber.ThreeEvent<MouseEvent>) => {
      event.stopPropagation();

      // A drag to turn the view that ends on a case isn't a click on it.
      if (event.delta > DRAG || !target || target.queue.includes(id)) {
        return;
      }

      hub.send({ type: 'plan', id: target.id, queue: [...target.queue, id] });
    }) satisfies Group['onClick'],
    onPointerOver: ((event: Fiber.ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      document.body.style.cursor = target ? 'pointer' : 'default';
    }) satisfies Group['onPointerOver'],
    onPointerOut: (() => {
      document.body.style.cursor = '';
    }) satisfies Group['onPointerOut'],
  };
};

export { useQueue };
