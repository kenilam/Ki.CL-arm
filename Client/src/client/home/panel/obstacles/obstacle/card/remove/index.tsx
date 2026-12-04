import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';

import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';

const Remove: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { remove } = useHomeContext();
  const { id, name } = useObstacleContext();

  return (
    <Button
      aria-label={t('obstacle_delete', { name })}
      block
      level='error'
      onClick={() => {
        remove({ id });
      }}
      size='small'
      variant='tertiary'
    >
      <Tb.TbTrash aria-hidden />
    </Button>
  );
};

export { Remove };
