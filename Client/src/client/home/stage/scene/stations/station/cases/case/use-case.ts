import type { Case } from 'arm/station/spec';

import { useHomeContext } from 'arm/client/home/context';

import {
  useQueue,
  useStationContext,
} from 'arm/client/home/stage/scene/stations/station/context';
import { useWaiting } from 'arm/client/home/stage/scene/stations/station/cases/use-waiting';

// A case on the cell stands where its arm reports it; one waiting on a pallet where the board says.
const useCase = ({ id }: Pick<Case, 'id'>) => {
  const { cells } = useHomeContext();
  const { station } = useStationContext();
  const { glow, ...handlers } = useQueue({ id });
  const waiting = useWaiting().find(({ own }) => {
    return own.id === id;
  });
  const live = () => {
    return cells.current.get(station.arm)?.cases.find((one) => {
      return one.id === id;
    });
  };

  return {
    glow,
    handlers,
    own: live() ?? waiting?.own,
    pose: () => {
      const now = live();

      return now ? { at: now.at, yaw: now.yaw } : (waiting?.pose ?? null);
    },
  };
};

export { useCase };
