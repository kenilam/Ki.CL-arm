import React from 'react';

import { Button } from 'design/components';

import { usePlayButton } from 'arm/client/home/use-play-button';

const Play: React.FunctionComponent = () => {
  return <Button {...usePlayButton()} block variant='secondary' />;
};

export { Play };
