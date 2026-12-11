import React from 'react';

import { Button } from 'design/components';

import { useHomeContext } from 'arm/client/home/context';
import { useStats } from 'arm/client/home/use-stats';

import { Figure } from './figure';

// The performance readout at a glance (D186): the simulation's pace and load, the arms' memory and the page's frame rate, once a second. A click opens the panel on the readout in depth.
const Stats: React.FunctionComponent = () => {
  const { setPane, showPanel } = useHomeContext();
  const { readout, format } = useStats();
  const { floor } = readout;

  return (
    <Button
      onClick={() => {
        setPane('stats');
        showPanel();
      }}
      variant='secondary'
    >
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

export { Stats };
