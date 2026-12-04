import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button, CardAction } from 'design/components';

import { usePlay } from './use-play';

const Play: React.FunctionComponent = () => {
  const { label, onClick, playing, started } = usePlay();

  return (
    <CardAction>
      <Button
        aria-label={label}
        disabled={playing && !started}
        onClick={onClick}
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
