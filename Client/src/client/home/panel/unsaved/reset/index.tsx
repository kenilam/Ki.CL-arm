import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useFloorContext } from 'arm/client/home/context';

const Reset: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { reset } = useFloorContext();

  return (
    <Button
      aria-label={t('draft_reset')}
      onClick={reset}
      size='small'
      variant='tertiary'
    >
      <Tb.TbArrowBackUp aria-hidden />
    </Button>
  );
};

export { Reset };
