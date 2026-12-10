import React from 'react';

import { Drop } from './drop';
import { Ground } from './ground';
import { Lines } from './lines';
import { Loose } from './loose';
import { Obstacles } from './obstacles';
import { Outline } from './outline';
import { Pallets } from './pallets';
import { Stations } from './stations';
import { Studio } from './studio';
import { useDelete } from './use-delete';
import { View } from './view';

const Contents: React.FunctionComponent = () => {
  useDelete();

  return (
    <>
      <View />
      <Ground />
      <Drop />
      <Lines />
      <Stations />
      <Pallets />
      <Loose />
      <Obstacles />
      <Outline />
      <Studio />
    </>
  );
};

export { Contents };
