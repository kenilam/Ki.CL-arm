import type { TFunction } from 'design/hooks';

import type { Line } from 'arm/client/home/context';

// A line's words in one language, from the names it was written with (D143). Obstacles are listed as the language lists things.
const say = ({ language, t }: { language: string; t: TFunction }) => {
  const list = new Intl.ListFormat(language, { type: 'conjunction' });

  return ({ names, values = {} }: Pick<Line, 'names' | 'values'>) => {
    const obstacles = names.obstacles?.map(({ index, shape }) => {
      return t('obstacle_name', {
        shape: t('shape', { context: shape }),
        index,
      });
    });

    return {
      arm: names.arm && t(names.arm.key, { number: names.arm.number }),
      values: {
        count: values.count,
        distance: values.distance,
        obstacles: obstacles && list.format(obstacles),
        pallet:
          names.pallet &&
          (names.pallet.number
            ? t('pallet_number', { number: names.pallet.number })
            : t('pallet_unnumbered')),
        receival:
          names.receival &&
          t('pallet_number', { number: names.receival.number }),
      },
    };
  };
};

export { say };
