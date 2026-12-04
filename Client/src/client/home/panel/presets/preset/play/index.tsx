import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button, CardAction } from 'design/components';
import { useTranslation } from 'design/hooks';
import { useNavigate } from 'design/router';

import { useFloorContext } from 'arm/client/home/context';
import type { Preset } from 'arm/client/home/context/setup-context/presets';

import { usePreset } from 'arm/client/home/panel/presets/preset/use-preset';

import { useStarted } from './use-started';

// Plays the preset from its address, or starts it over while it plays, once the floor has moved on from how it starts.
const Play: React.FunctionComponent<Pick<Preset, 'id'>> = ({ id }) => {
  const { t } = useTranslation('arm');
  const navigate = useNavigate();
  const { restart } = useFloorContext();
  const { playing } = usePreset({ id });
  const started = useStarted();

  return (
    <CardAction>
      <Button
        aria-label={t('preset', { context: playing ? 'restart' : 'play' })}
        disabled={playing && !started}
        onClick={() => {
          return playing ? restart() : navigate(`../${id}`);
        }}
        size='small'
        variant='secondary'
      >
        {playing ? (
          <Tb.TbRotate aria-hidden />
        ) : (
          <Tb.TbPlayerPlayFilled aria-hidden />
        )}
      </Button>
    </CardAction>
  );
};

export { Play };
