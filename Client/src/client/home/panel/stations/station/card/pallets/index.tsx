import React from 'react';

import { List } from 'design/components';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

import { Pallet } from './pallet';

const Pallets: React.FunctionComponent = () => {
  const { pallets } = useStationContext();

  return pallets.length ? (
    <List gap='narrowest'>
      {pallets.map(({ id }) => {
        return <Pallet id={id} key={id} />;
      })}
    </List>
  ) : null;
};

export { Pallets };
