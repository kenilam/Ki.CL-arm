import React from 'react';

import { Button } from 'design/components';

import { useReadout } from 'arm/client/home/use-readout';

import { useOpen } from 'arm/client/home/stage/controls/stats/use-open';

import { Figure } from './figure';

// The performance readout at a glance (D186): the simulation's pace and load, the arms' memory and the page's frame rate, once a second.
const Default: React.FunctionComponent = () => {
  const { readout, format } = useReadout();
  const { floor } = readout;

  return (
    <Button {...useOpen()} variant='secondary'>
      <Figure
        figure={{
          kind: 'sim',
          values: [
            format.pace(floor?.pace ?? null),
            format.share(floor?.load ?? 0),
          ],
        }}
      />
      <Figure
        figure={{ kind: 'mem', values: [format.memory(floor?.heap ?? 0)] }}
      />
      <Figure figure={{ kind: 'fps', values: [format.count(readout.rate)] }} />
    </Button>
  );
};

export { Default };
