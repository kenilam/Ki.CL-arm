import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';

const Reset: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { reset } = useHomeContext();

  return (
    <Button
      aria-label={t('draft_reset')}
      block
      onClick={reset}
      variant='secondary'
    >
      <Tb.TbReload aria-hidden />
    </Button>
  );
};

export { Reset };
