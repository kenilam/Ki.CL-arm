import React from 'react';

import * as hex from 'arm/grid/hex';

import * as Drawn from 'arm/scene';

import { STATIONS } from 'arm/preview/floor';

// The cell as the floor draws it: its outline, its arm at rest with its light on, striped at a belt's end, and its buffer.
const Station: React.FunctionComponent<{ arm: string }> = ({ arm }) => {
  const station = STATIONS.find((one) => {
    return one.arm === arm;
  });

  if (!station) {
    return null;
  }

  const at = hex.centre(station.hex);
  const { belts, buffer } = station.layout;

  return (
    <group position={[at.x, 0, at.z]}>
      <Drawn.Hex />
      <Drawn.Rest.On />
      {belts.some(({ end }) => {
        return end;
      }) ? (
        <Drawn.Stripe />
      ) : null}
      {buffer ? (
        <Drawn.PalletProvider position={buffer}>
          <Drawn.Pallet />
        </Drawn.PalletProvider>
      ) : null}
    </group>
  );
};

export { Station };
