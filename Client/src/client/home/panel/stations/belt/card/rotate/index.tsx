import React from 'react';

import classNames from 'classnames';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { useBeltContext } from 'arm/client/home/panel/stations/belt/context';

import { useRotate } from './use-rotate';

const Rotate: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { name } = useBeltContext();
  const rotation = useRotate();

  return (
    <Button
      aria-label={t('belt_turn', { name })}
      block
      onClick={rotation.onClick}
      size='small'
      variant='secondary'
    >
      <Tb.TbRotateDot
        aria-hidden
        className={classNames({
          [`${CLASS_NAME}__blocked-icon`]: rotation.blocked.flashing,
        })}
        onAnimationEnd={rotation.blocked.onAnimationEnd}
      />
    </Button>
  );
};

export { Rotate };
