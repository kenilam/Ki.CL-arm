import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { useHomeContext } from 'arm/client/home/context';
import { PANEL } from 'arm/client/home/constants';

import './styles.scss';

const Open: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { cornerRef, pressSetup } = useHomeContext();

  return (
    <Button
      aria-label={t('setup_open')}
      className={`${CLASS_NAME}__controls__open`}
      onClick={pressSetup}
      popoverTarget={PANEL}
      ref={cornerRef}
      variant='secondary'
    >
      <Tb.TbSettings aria-hidden />
    </Button>
  );
};

export { Open };
