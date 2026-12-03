import * as place from 'arm/hub/room';

import { useFloorContext, useRoom } from 'arm/client/home/context';

import { type limits, MIN } from './limits';

// A size past a limit is taken as that limit, and one the obstacle can't take where it stands (D69) isn't applied; either way `flash` runs.
const useApply = ({ flash }: { flash: () => void }) => {
  const { place: put } = useFloorContext();
  const room = useRoom();

  return (typed: string, { at, max }: ReturnType<typeof limits>) => {
    const asked = Number(typed);

    if (typed === '' || !Number.isFinite(asked)) {
      return;
    }

    const next = Math.min(max, Math.max(MIN, asked));
    const sized = at(next);
    const fits = place.fits(room(), sized);

    if (fits) {
      put(sized);
    }

    if (!fits || Math.abs(next - asked) > 1e-6) {
      flash();
    }
  };
};

export { useApply };
