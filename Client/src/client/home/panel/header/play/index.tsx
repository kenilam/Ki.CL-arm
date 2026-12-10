import React from 'react';

import { Button } from 'design/components';

import { usePlay } from 'arm/client/home/use-play';

const Play: React.FunctionComponent = () => {
  return (
    <Button
      {...usePlay()}
      block
      level='confirm'
      size='small'
      variant='secondary'
    />
  );
};

export { Play };
