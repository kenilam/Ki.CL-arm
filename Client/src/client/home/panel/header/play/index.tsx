import React from 'react';

import { Button } from 'design/components';

import { usePlay } from 'arm/client/home/use-play';

const Play: React.FunctionComponent = () => {
  return <Button {...usePlay()} block size='small' variant='secondary' />;
};

export { Play };
