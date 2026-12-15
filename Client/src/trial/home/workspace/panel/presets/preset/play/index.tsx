import React from 'react';

import { Button, CardAction } from 'design/components';

import * as Tb from 'react-icons/tb';

import { useTranslation } from 'design/hooks';

import { useName } from 'arm/trial/home/workspace/panel/presets/preset/use-name';
import { usePlay } from './use-play';

import type * as Spec from 'arm/trial/home/spec';

type Props = Pick<Spec.Preset, 'id'>;

const Play: React.FunctionComponent<Props> = ({ id }) => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const name = useName(id);
  const { current, play } = usePlay(id);

  return (
    <CardAction>
      <Button
        aria-label={t('action', {
          context: current ? 'restart' : 'run',
          name,
        })}
        onClick={play}
        size='small'
        variant='secondary'
      >
        {current ? (
          <Tb.TbRotate aria-hidden />
        ) : (
          <Tb.TbPlayerPlayFilled aria-hidden />
        )}
      </Button>
    </CardAction>
  );
};

export { Play };
