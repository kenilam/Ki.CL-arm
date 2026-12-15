import React from 'react';

import * as Tb from 'react-icons/tb';

import classNames from 'classnames';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME, PANEL } from 'arm/trial/home/workspace/constants';

import './styles.scss';

const Open: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });

  return (
    <Button
      className={classNames(
        `${CLASS_NAME}__open`,
        'kicl-position-fixed',
        'kicl-inset-block-start',
        'kicl-inset-inline-end',
        'kicl-z-index-floating'
      )}
      aria-label={t('action', { context: 'open_setup' })}
      popoverTarget={PANEL}
      variant='secondary'
    >
      <Tb.TbSettings aria-hidden />
    </Button>
  );
};

export { Open };
