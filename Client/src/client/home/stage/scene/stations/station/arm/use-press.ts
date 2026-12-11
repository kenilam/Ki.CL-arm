import type { Fiber } from 'arm/three';
import { centre } from 'arm/grid/hex';

import { useHomeContext } from 'arm/client/home/context';

import { DRAG } from 'arm/client/home/stage/scene/constants';
import { useMove } from 'arm/client/home/stage/scene/use-move';
import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

// An arm is moved by dragging it (D121). One at a belt's end is part of its belt, so a press on it picks the belt instead, though it's still an arm to the log (D151). A click on any arm clears its moments from the floor (D142), and while the log shows, also follows it there (D134).
const usePress = () => {
  const { follow, pane, select, settle } = useHomeContext();
  const { station } = useStationContext();
  const move = useMove({
    from: centre(station.hex),
    id: station.arm,
    kind: 'arm',
  });
  const belt = station.layout.belts.find(({ end }) => {
    return end;
  });

  const press = belt
    ? {
        // Nothing behind it takes the press either.
        onPointerDown: ((event: Fiber.ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
        }) satisfies Fiber.ThreeElements['group']['onPointerDown'],
        onClick: ((event: Fiber.ThreeEvent<MouseEvent>) => {
          event.stopPropagation();

          if (event.delta <= DRAG) {
            select(belt.id, { focus: true, kind: 'arm', reveal: 'stations' });
          }
        }) satisfies Fiber.ThreeElements['group']['onClick'],
      }
    : move;

  return {
    ...press,
    onClick: ((event: Fiber.ThreeEvent<MouseEvent>) => {
      press.onClick(event);

      if (event.delta > DRAG) {
        return;
      }

      settle(station.arm);

      if (pane === 'log') {
        follow(station.arm);
      }
    }) satisfies Fiber.ThreeElements['group']['onClick'],
  };
};

export { usePress };
