import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Box } from 'arm/protocol';

import { CLASS_NAME } from 'arm/constants';

import { useRotate } from './use-rotate';

import './styles.scss';

// Turns the obstacle a quarter at a time. Its icon is turned as far as the obstacle is: 0, 90, 180 or 270 degrees, and its tooltip shows the angle.
const Rotate: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  const { t } = useTranslation('arm');
  const rotation = useRotate({ id });

  if (!rotation) {
    return null;
  }

  return (
    <ListItem>
      <Button
        aria-label={t('obstacle_rotate', { angle: rotation.angle })}
        block
        disabled={!rotation.fits}
        onClick={rotation.rotate}
        size='small'
        variant='secondary'
      >
        <Tb.TbRotateDot
          aria-hidden
          className={`${CLASS_NAME}__turn`}
          style={{ rotate: `${rotation.spin}deg` }}
        />
      </Button>
    </ListItem>
  );
};

export { Rotate };
