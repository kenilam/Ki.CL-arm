import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button, CardAction } from 'design/components';

import type { Preset } from 'arm/client/home/context/setup-context/presets';

import { usePlay } from './use-play';

const Play: React.FunctionComponent<Pick<Preset, 'id'>> = ({ id }) => {
  const { label, playing, started, play } = usePlay({ id });

  return (
    <CardAction>
      <Button
        aria-label={label}
        disabled={playing && !started}
        onClick={play}
        size='small'
        variant='secondary'
      >
        {playing ? (
          <Tb.TbRotate aria-hidden />
        ) : (
          <Tb.TbPlayerPlay aria-hidden />
        )}
      </Button>
    </CardAction>
  );
};

export { Play };
