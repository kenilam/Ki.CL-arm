import React from 'react';

import * as Drawn from 'arm/scene';

import { Belts } from './belts';
import { BOUNDS, CENTRE } from './floor';
import { Pallets } from './pallets';
import { Stations } from './stations';
import { View } from './view';

const Contents: React.FunctionComponent = () => {
  return (
    <>
      <View />
      <Drawn.Lights at={CENTRE} />
      <Drawn.GroundProvider bounds={BOUNDS}>
        <Drawn.Ground />
      </Drawn.GroundProvider>
      <Belts />
      <Stations />
      <Pallets />
    </>
  );
};

export { Contents };
