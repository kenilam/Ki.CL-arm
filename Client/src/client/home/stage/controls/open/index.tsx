import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { PANEL } from 'arm/client/home/constants';

const Open: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');

  return (
    <Button
      aria-label={t('setup_open')}
      popoverTarget={PANEL}
      variant='secondary'
    >
      <Tb.TbSettings aria-hidden />
    </Button>
  );
};

export { Open };
