import { useTranslation } from 'design/hooks';

import type { Box } from 'arm/protocol';

import { useNames } from 'arm/client/home/panel/names';

const useValue = ({ id }: Pick<Box, 'id'>) => {
  const { t } = useTranslation('arm');

  return { id, name: useNames(t).obstacle(id) ?? '' };
};

export { useValue };
