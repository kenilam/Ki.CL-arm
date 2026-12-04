import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Box } from 'arm/protocol';

import { useHomeContext } from 'arm/client/home/context';

import { useName } from 'arm/client/home/panel/context/obstacles/obstacle/context';

const Remove: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  const { t } = useTranslation('arm');
  const { remove } = useHomeContext();
  const name = useName({ id });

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
