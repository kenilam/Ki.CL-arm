import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Box } from 'arm/protocol';

import { useFloorContext } from 'arm/client/home/context';

import { useName } from 'arm/client/home/panel/obstacles/obstacle/use-name';

const Remove: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  const { t } = useTranslation('arm');
  const { remove } = useFloorContext();
  const name = useName({ id });

  return (
    <ListItem>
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
    </ListItem>
  );
};

export { Remove };
