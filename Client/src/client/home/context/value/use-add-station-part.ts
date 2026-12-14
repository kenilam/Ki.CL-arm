import type { Kind } from 'arm/client/home/kinds';

import type { useChanges } from './use-changes';
import { nearest, type useEdits } from './use-edits';
import type { useSelect } from './use-select';

// An arm goes to the free cell nearest the point; a pallet or a belt to the spot nearest it, no farther than `within` (D117). An arm or a belt is named here, so it's selected now and its card takes the focus once the hub has it; a pallet's name is the slot it lands on.
const useAddStationPart = ({
  change,
  select,
  spots,
}: Pick<ReturnType<typeof useChanges>, 'change'> &
  Pick<ReturnType<typeof useSelect>, 'select'> &
  Pick<ReturnType<typeof useEdits>, 'spots'>) => {
  return {
    addStationPart: async ({
      at,
      kind,
      reveal,
      within,
    }: {
      at: { x: number; z: number };
      kind: Kind;
      reveal: boolean;
      within?: number;
    }) => {
      const shown = {
        focus: true,
        reveal: reveal ? ('stations' as const) : null,
      };
      const arm = crypto.randomUUID();
      const line = crypto.randomUUID();

      const ADD = {
        arm: async () => {
          select(arm, shown);
          await change({ type: 'add-station', at, arm });
        },
        belt: async () => {
          const spot = nearest({ at, spots: spots.belt, within });

          if (!spot) {
            return;
          }

          const { length, side, start } = spot;

          select(line, shown);
          await change({ type: 'add-belt', arm, length, line, side, start });
        },
        pallet: async () => {
          const spot = nearest({ at, spots: spots.pallet, within });

          if (!spot) {
            return;
          }

          const outcome = await change({ type: 'add-pallet', at: spot.at });

          if ('message' in outcome && outcome.message.type === 'place') {
            select(outcome.message.target.id, shown);
          }
        },
      };

      await ADD[kind]();
    },
  };
};

export { useAddStationPart };
