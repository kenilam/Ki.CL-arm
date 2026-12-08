import type { Case } from 'arm/station/spec';

import { useHomeContext } from 'arm/client/home/context';

import { useFollow } from 'arm/client/home/stage/scene/use-follow';
import {
  useQueue,
  useStationContext,
} from 'arm/client/home/stage/scene/stations/station/context';
import { useWaiting } from 'arm/client/home/stage/scene/stations/station/cases/use-waiting';

const useCase = ({ id }: Pick<Case, 'id'>) => {
  const { cells, targets } = useHomeContext();
  const { station } = useStationContext();
  const { highlight, ...handlers } = useQueue({ arm: station.arm, id });
  const waiting = useWaiting().find(({ spec }) => {
    return spec.id === id;
  });
  const live = () => {
    return cells.current.get(station.arm)?.cases.find((one) => {
      return one.id === id;
    });
  };

  // The pallet it stands on, so the case is outlined and moved with it (D121); one on the arm's own pile is outlined with its arm (D125).
  const pallet =
    targets.find(({ cases }) => {
      return cases.some((one) => {
        return one.id === id;
      });
    })?.id ?? null;

  return {
    pallet,
    selection: pallet ?? station.arm,
    follow: useFollow({
      follows: (moving) => {
        return moving.kind === 'pallet' && moving.id === pallet;
      },
    }),
    highlight,
    handlers,
    spec: live() ?? waiting?.spec,
    pose: () => {
      const now = live();

      return now ? { at: now.at, yaw: now.yaw } : (waiting?.pose ?? null);
    },
  };
};

export { useCase };
