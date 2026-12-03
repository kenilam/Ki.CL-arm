import React from 'react';

import classNames from 'classnames';
import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { PANEL } from 'arm/client/home/panel/constants';

import './styles.scss';

// The setup panel's button, in the frame's corner.
const Open: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');

  return (
    <Button
      aria-label={t('setup_open')}
      className={classNames(
        `${CLASS_NAME}__open`,
        'kicl-position-absolute',
        'kicl-inset-block-start',
        'kicl-inset-inline-end'
      )}
      popoverTarget={PANEL}
      variant='secondary'
    >
      <Tb.TbSettings aria-hidden />
    </Button>
  );
};

export { Open };
