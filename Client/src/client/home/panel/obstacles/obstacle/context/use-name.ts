import type { Box } from 'arm/protocol';

import { useTranslation } from 'design/hooks';

import { shapeOf } from 'arm/client/home/shapes';
import { useHomeContext } from 'arm/client/home/context';

// An obstacle's name: its shape and its place in the list.
const useName = ({ id }: Pick<Box, 'id'>) => {
  const { t } = useTranslation('arm');
  const { obstacles } = useHomeContext();
  const index =
    obstacles.findIndex((one) => {
      return one.id === id;
    }) + 1;

  return t('obstacle_name', {
    shape: t('shape', { context: shapeOf({ id }) }),
    index,
  });
};

export { useName };
