import type { ButtonProps } from 'design/components';

import { useHomeContext } from 'arm/client/home/context';

import { useFlash } from 'arm/client/home/panel/use-flash';

import { useBeltContext } from 'arm/client/home/panel/stations/belt/context';

// A turned belt is a new one from the same first cell, with a new pickup arm (D112, D116), so the new belt takes the selection once the hub has it; one that can't turn stays, and the control flashes.
const useRotate = () => {
  const { change, select } = useHomeContext();
  const { id } = useBeltContext();
  const blocked = useFlash();

  const turn = async () => {
    const line = crypto.randomUUID();
    const outcome = await change({
      type: 'turn-belt',
      id,
      line,
      arm: crypto.randomUUID(),
    });

    if ('reason' in outcome) {
      blocked.flash();

      return;
    }

    select(line, { focus: true });
  };

  return {
    blocked,
    onClick: (() => {
      void turn();
    }) satisfies ButtonProps['onClick'],
  };
};

export { useRotate };
