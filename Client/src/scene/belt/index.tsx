import React from 'react';

import * as layout from 'arm/grid/layout';

import { useBeltContext } from './context';
import { Part } from './part';
import { parts } from './parts';

const Belt: React.FunctionComponent = () => {
  const { line } = useBeltContext();
  const middle = layout.onLine(line, (line.start + line.end) / 2);

  return (
    <group position={[middle.x, 0, middle.z]} rotation-y={-line.heading}>
      {parts({ line }).map(({ id }) => {
        return <Part id={id} key={id} />;
      })}
    </group>
  );
};

export { Belt };
export { BeltProvider } from './context';
