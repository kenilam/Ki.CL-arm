import type { Box } from 'arm/protocol';

import { useTranslation } from 'design/hooks';

import { useFloorContext } from 'arm/client/home/context';

const SHAPES = ['crate', 'pillar', 'beam'] as const;

// An obstacle's name: its shape, from the start of its id, and its place in the list.
const useName = ({ id }: Pick<Box, 'id'>) => {
  const { t } = useTranslation('arm');
  const { obstacles } = useFloorContext();
  const shape =
    SHAPES.find((one) => {
      return id.startsWith(one);
    }) ?? 'obstacle';
  const index =
    obstacles.findIndex((one) => {
      return one.id === id;
    }) + 1;

  return t('obstacle_name', {
    shape: t('shape', { context: shape }),
    index,
  });
};

export { useName };
