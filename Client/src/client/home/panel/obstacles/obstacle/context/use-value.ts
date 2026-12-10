import { useTranslation } from 'design/hooks';

import type { Obstacle } from 'arm/protocol';

import { useHomeContext } from 'arm/client/home/context';
import { useNames } from 'arm/client/home/panel/names';

const useValue = ({ id }: Pick<Obstacle, 'id'>) => {
  const { t } = useTranslation('arm');
  const { shape } = useHomeContext().obstacles.find((one) => {
    return one.id === id;
  })!;

  return { id, shape, name: useNames(t).obstacle({ id, shape }) ?? '' };
};

export { useValue };
