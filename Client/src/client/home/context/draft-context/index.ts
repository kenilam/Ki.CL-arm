import { useEffect, useRef } from 'react';

import type { useBoardContext } from 'arm/client/home/context/board-context';
import type { useObstaclesContext } from 'arm/client/home/context/obstacles-context';
import type { useSetupContext } from 'arm/client/home/context/setup-context';

// Notes the draft as it stands while it plays: its obstacles and the cases left on each pallet.
const useDraftContext = ({
  setup,
  drafting,
  note,
  obstacles,
  targets,
}: Pick<ReturnType<typeof useSetupContext>, 'setup' | 'drafting' | 'note'> &
  Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'> &
  Pick<ReturnType<typeof useBoardContext>, 'targets'>) => {
  const unreported = useRef(targets);

  useEffect(() => {
    // Before the hub's first board the pallets look empty, which would keep a floor with none.
    if (!drafting || !setup || targets === unreported.current) {
      return;
    }

    note({
      origin: setup.origin,
      preset: { ...setup.preset, obstacles },
      cases: Object.fromEntries(
        targets.map(({ id, cases }) => {
          return [id, cases];
        })
      ),
    });
  }, [drafting, note, obstacles, setup, targets]);
};

export { useDraftContext };
