import type { Case } from 'arm/station/spec';

import { useHomeContext } from 'arm/client/home/context';

import {
  useQueue,
  useStationContext,
} from 'arm/client/home/stage/scene/stations/station/context';
import { useWaiting } from 'arm/client/home/stage/scene/stations/station/cases/use-waiting';

const useCase = ({ id }: Pick<Case, 'id'>) => {
  const { cells } = useHomeContext();
  const { station } = useStationContext();
  const { highlight, ...handlers } = useQueue({ id });
  const waiting = useWaiting().find(({ spec }) => {
    return spec.id === id;
  });
  const live = () => {
    return cells.current.get(station.arm)?.cases.find((one) => {
      return one.id === id;
    });
  };

  return {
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
