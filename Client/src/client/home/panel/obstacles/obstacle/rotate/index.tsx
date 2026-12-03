import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Box } from 'arm/protocol';

import { CLASS_NAME } from 'arm/constants';

import { useName } from 'arm/client/home/panel/obstacles/obstacle/use-name';

import { useRotate } from './use-rotate';

import './styles.scss';

// Turns the obstacle a quarter at a time. Its icon is turned as far as the obstacle is: 0, 90, 180 or 270 degrees, and its name, shown as the button's tooltip, says the angle.
const Rotate: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  const { t } = useTranslation('arm');
  const name = useName({ id });
  const rotation = useRotate({ id });

  if (!rotation) {
    return null;
  }

  return (
    <ListItem>
      <Button
        aria-label={t('obstacle_rotate', { name, angle: rotation.angle })}
        block
        disabled={!rotation.fits}
        onClick={rotation.rotate}
        size='small'
        variant='secondary'
      >
        <Tb.TbRotateRectangle
          aria-hidden
          className={`${CLASS_NAME}__turn--${rotation.angle}`}
        />
      </Button>
    </ListItem>
  );
};

export { Rotate };
