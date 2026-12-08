import React from 'react';

import * as Drawn from 'arm/client/home/stage/scene/belt';

import { useLineContext } from 'arm/client/home/stage/scene/lines/line/context';

import { usePress } from './use-press';

const Belt: React.FunctionComponent = () => {
  const { line } = useLineContext();

  return (
    <group {...usePress()} userData={{ selection: line.id }}>
      <Drawn.BeltProvider line={line}>
        <Drawn.Belt />
      </Drawn.BeltProvider>
    </group>
  );
};

export { Belt };
