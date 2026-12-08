import type { Fiber } from 'arm/three';
import type { Case } from 'arm/station/spec';

import { useHomeContext } from 'arm/client/home/context';

import { DRAG } from 'arm/client/home/stage/scene/constants';

type Group = Fiber.ThreeElements['group'];

const useQueue = ({ arm, id }: Pick<Case, 'id'> & { arm: string }) => {
  const { cells, hub, targets } = useHomeContext();
  const target = targets.find((one) => {
    return one.cases.some((spec) => {
      return spec.id === id;
    });
  });
  // A case set aside on the buffer is on the buffer's own queue, whichever pallet it came from (D132).
  const buffered = () => {
    const cell = cells.current.get(arm);

    return cell?.aside.includes(id) ? cell.buffered : null;
  };
  const toggled = (queue: string[]) => {
    return queue.includes(id)
      ? queue.filter((one) => {
          return one !== id;
        })
      : [...queue, id];
  };
  const clickable = !!buffered() || !!target;

  return {
    highlight:
      targets.some(({ queue }) => {
        return queue.includes(id);
      }) || buffered()?.includes(id)
        ? ('queued' as const)
        : ('none' as const),
    onClick: ((event: Fiber.ThreeEvent<MouseEvent>) => {
      event.stopPropagation();

      const aside = buffered();
      // A click queues a case and a second takes it off the queue (D130).
      const message = aside
        ? { type: 'buffer' as const, arm, queue: toggled(aside) }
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
