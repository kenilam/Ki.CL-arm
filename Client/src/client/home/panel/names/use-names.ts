import type { TFunction } from 'design/hooks';

import { numbers, useHomeContext } from 'arm/client/home/context';
import type { Obstacle } from 'arm/protocol';

// Today's names, in the words `t` gives: a card names a thing as the floor stands now (D111).
const useNames = (t: TFunction) => {
  const number = numbers(useHomeContext());

  return {
    arm: (arm: string) => {
      const named = number.arm(arm);

      return named ? t(named.key, { number: named.number }) : null;
    },
    obstacle: ({ id, shape }: Pick<Obstacle, 'id' | 'shape'>) => {
      const index = number.obstacle(id);

      return index
        ? t('obstacle_name', {
            shape: t('shape', { context: shape }),
            index,
          })
        : null;
    },
  };
};

export { useNames };
