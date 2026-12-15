import React from 'react';

import * as hex from 'arm/grid/hex';

import * as Drawn from 'arm/scene';

import { Arm } from './arm';
import { Cases } from './cases';
import { useStationContext } from './context';
import { Held } from './held';
import { Notice } from './notice';
import { Pallets } from './pallets';
import { useCarried } from './use-carried';

// Everything in a cell is in the cell's own frame, its arm's base at the middle.
const Contents: React.FunctionComponent = () => {
  const { station } = useStationContext();
  const at = hex.centre(station.hex);

  return (
    <group ref={useCarried()}>
      <group position={[at.x, 0, at.z]}>
        <Drawn.Hex />
        <Arm />
        <Pallets />
        <Cases />
        <Held />
        <Notice />
      </group>
    </group>
  );
};

export { Contents };
