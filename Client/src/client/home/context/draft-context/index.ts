import { useEffect, useRef } from 'react';

import { useParams } from 'design/router';

import type { useBoardContext } from 'arm/client/home/context/board-context';
import type { useObstaclesContext } from 'arm/client/home/context/obstacles-context';
import type { useSetupContext } from 'arm/client/home/context/setup-context';

// Notes the draft as it stands while it plays at the root: its obstacles and the cases left on each pallet.
const useDraftContext = ({
  setup,
  draft,
  obstacles,
  targets,
}: Pick<ReturnType<typeof useSetupContext>, 'setup' | 'draft'> &
  Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'> &
  Pick<ReturnType<typeof useBoardContext>, 'targets'>) => {
  const { id } = useParams();
  const { note } = draft;
  const unreported = useRef(targets);

  useEffect(() => {
    // Before the hub's first board the pallets look empty, which would keep a floor with none.
    if (id || !setup || targets === unreported.current) {
      return;
    }

    note({
      origin: setup.origin,
      preset: { ...setup.preset, obstacles },
      cases: Object.fromEntries(
        targets.map(({ id: pallet, cases }) => {
          return [pallet, cases];
        })
      ),
    });
  }, [id, note, obstacles, setup, targets]);
};

export { useDraftContext };
