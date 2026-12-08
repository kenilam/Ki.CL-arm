import type { ButtonProps } from 'design/components';

import { index } from 'arm/grid/hex';

import { useHomeContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

// A pallet on the station's first free slot, counting round its sides in order, selected with its card taking the focus once the hub has it, as one from the add card is (D128). With no free slot, `reason` says why.
const useAdd = () => {
  const { change, select, spots } = useHomeContext();
  const { hex } = useStationContext();
  const spot = spots.pallet.find(({ at }) => {
    return index(at.parent) === index(hex);
  });

  const add = async () => {
    if (!spot) {
      return;
    }

    const outcome = await change({ type: 'add-pallet', at: spot.at });

    if ('message' in outcome && outcome.message.type === 'place') {
      select(outcome.message.target.id, { focus: true });
    }
  };

  return {
    reason: spot ? null : ('no_slot' as const),
    onClick: (() => {
      void add();
    }) satisfies ButtonProps['onClick'],
  };
};

export { useAdd };
