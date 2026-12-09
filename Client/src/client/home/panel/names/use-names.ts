import type { TFunction } from 'design/hooks';

import { numbers, useHomeContext } from 'arm/client/home/context';
import { shapeOf } from 'arm/client/home/shapes';

// Today's names, in the words `t` gives: a card names a thing as the floor stands now (D111).
const useNames = (t: TFunction) => {
  const number = numbers(useHomeContext());

  return {
    arm: (arm: string) => {
      const named = number.arm(arm);

      return named ? t(named.key, { number: named.number }) : null;
    },
    obstacle: (id: string) => {
      const index = number.obstacle(id);

      return index
        ? t('obstacle_name', {
            shape: t('shape', { context: shapeOf({ id }) }),
            index,
          })
        : null;
    },
  };
};

export { useNames };
