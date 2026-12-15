import React from 'react';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';

import { Pallet } from './pallet';

import { BUFFER, INCOMING } from 'arm/trial/home/workspace/context';

const Pallets: React.FunctionComponent = () => {
  const { applied } = useStageContext();

  return (
    <>
      {INCOMING.slice(0, applied.stacks).map((position) => {
        return <Pallet key={position.join()} position={position} />;
      })}
      <Pallet position={BUFFER.position} />
    </>
  );
};

export { Pallets };
