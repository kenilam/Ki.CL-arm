import React from 'react';

import * as layout from 'arm/grid/layout';

import { useLineContext } from 'arm/client/home/stage/scene/lines/line/context';

import { Part } from './part';
import { parts } from './context';

const Belt: React.FunctionComponent = () => {
  const { line } = useLineContext();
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
