import React from 'react';

import { pile } from 'arm/client/home/context';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';

import { Field } from './field';
import { Locked } from './locked';

import './styles.scss';

// The count can change only while no case is held, queued or gone from the pile.
const Count: React.FunctionComponent = () => {
  return { field: <Field />, locked: <Locked /> }[
    pile.locked(usePalletContext()) ? 'locked' : 'field'
  ];
};

export { Count };
