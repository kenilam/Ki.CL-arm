import React from 'react';

import { List } from 'design/components';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

import { Add } from './add';
import { Pallet } from './pallet';

// The add card, then the pallets newest first, like the stations and the belts. A leaving station takes no new pallet.
const Pallets: React.FunctionComponent = () => {
  const { leaving, pallets } = useStationContext();

  return leaving && !pallets.length ? null : (
    <List gap='narrower'>
      {leaving ? null : <Add />}
      {pallets.toReversed().map(({ id }) => {
        return <Pallet id={id} key={id} />;
      })}
    </List>
  );
};

export { Pallets };
