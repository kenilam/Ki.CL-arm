import React from 'react';

import classNames from 'classnames';

import * as Tb from 'react-icons/tb';

import { Button, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { shapeOf } from 'arm/client/home/context';

import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';

import { useRotate } from './use-rotate';

import './styles.scss';

// Turns the obstacle 45 degrees at a time. Its icon turns with it, and its tooltip shows the angle.
const Rotate: React.FunctionComponent = () => {
  const { id } = useObstacleContext();
  const { t } = useTranslation('arm');
  const rotation = useRotate();

  // A cone is round, so turning it changes nothing.
  if (!rotation || shapeOf({ id }) === 'cone') {
    return null;
  }

  return (
    <ListItem>
      <Button
        aria-label={t('obstacle_rotate', { angle: rotation.angle })}
        block
        onClick={rotation.onClick}
        size='small'
        variant='secondary'
      >
        <Tb.TbRotateDot
          aria-hidden
          className={classNames(`${CLASS_NAME}__turn`, {
            [`${CLASS_NAME}__blocked-icon`]: rotation.blocked.flashing,
          })}
          onAnimationEnd={rotation.blocked.onAnimationEnd}
          style={{ rotate: `${rotation.spin}deg` }}
        />
      </Button>
    </ListItem>
  );
};

export { Rotate };
