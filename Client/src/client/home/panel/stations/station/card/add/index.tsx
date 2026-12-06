import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

const Add: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { change } = useHomeContext();
  const { hex } = useStationContext();

  return (
    <Button
      onClick={() => {
        change({ type: 'add-pallet', hex });
      }}
      size='small'
      variant='secondary'
    >
      <Tb.TbPlus aria-hidden />
      {t('pallet_add')}
    </Button>
  );
};

export { Add };
