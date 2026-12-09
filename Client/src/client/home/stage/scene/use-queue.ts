import type { Fiber } from 'arm/three';
import type { Case } from 'arm/station/spec';

import { useHomeContext } from 'arm/client/home/context';

import { DRAG } from 'arm/client/home/stage/scene/constants';

type Group = Fiber.ThreeElements['group'];

type Aside = { arm: string; queue: string[] };

// A click queues a case on its pallet and a second takes it off (D68, D130). A case an arm set aside on its buffer is on the buffer's own queue instead, whichever pallet it came from (D132): `aside` reads that queue at the moment it's asked.
const useQueue = ({
  aside,
  id,
}: Pick<Case, 'id'> & { aside: () => Aside | null }) => {
  const { hub, targets } = useHomeContext();
  const target = targets.find((one) => {
    return one.cases.some((spec) => {
      return spec.id === id;
    });
  });
  const toggled = (queue: string[]) => {
    return queue.includes(id)
      ? queue.filter((one) => {
          return one !== id;
        })
      : [...queue, id];
  };
  const clickable = !!aside() || !!target;

  return {
    highlight:
      targets.some(({ queue }) => {
        return queue.includes(id);
      }) || aside()?.queue.includes(id)
        ? ('queued' as const)
        : ('none' as const),
    onClick: ((event: Fiber.ThreeEvent<MouseEvent>) => {
      event.stopPropagation();

      const buffer = aside();
      const message = buffer
        ? {
            type: 'buffer' as const,
            arm: buffer.arm,
            queue: toggled(buffer.queue),
          }
        : target
          ? {
              type: 'plan' as const,
              id: target.id,
              queue: toggled(target.queue),
            }
          : null;

      // A drag to turn the view that ends on a case isn't a click on it.
      if (event.delta > DRAG || !message) {
        return;
      }

      hub.send(message);
    }) satisfies Group['onClick'],
    onPointerOver: ((event: Fiber.ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      document.body.style.cursor = clickable ? 'pointer' : 'default';
    }) satisfies Group['onPointerOver'],
    onPointerOut: (() => {
      document.body.style.cursor = '';
    }) satisfies Group['onPointerOut'],
  };
};

export { useQueue };
