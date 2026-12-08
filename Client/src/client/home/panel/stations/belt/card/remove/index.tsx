import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';

import { useBeltContext } from 'arm/client/home/panel/stations/belt/context';

// Its pickup arm goes with it (D86).
const Remove: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { change } = useHomeContext();
  const { id, name } = useBeltContext();

  return (
    <Button
      aria-label={t('belt_delete', { name })}
      block
      level='error'
      onClick={() => {
        void change({ type: 'delete-belt', id });
      }}
      size='small'
      variant='ghost'
    >
      <Tb.TbTrash aria-hidden />
    </Button>
  );
};

export { Remove };
