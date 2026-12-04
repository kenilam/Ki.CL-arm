import React from 'react';

import * as hex from 'arm/grid/hex';

import { Arm } from './arm';
import { Cases } from './cases';
import { useStationContext } from './context';
import { Held } from './held';
import { Hex } from './hex';
import { Pallets } from './pallets';

// Everything in a cell is in the cell's own frame, its arm's base at the middle.
const Contents: React.FunctionComponent = () => {
  const { station } = useStationContext();
  const at = hex.centre(station.hex);

  return (
    <group position={[at.x, 0, at.z]}>
      <Hex />
      <Arm />
      <Pallets />
      <Cases />
      <Held />
    </group>
  );
};

export { Contents };
