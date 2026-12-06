import React from 'react';

import { pile } from 'arm/client/home/context';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';

import { Cases } from './cases';
import { Field } from './field';

// The count can change only while no case has left the pile (D76).
const Count: React.FunctionComponent = () => {
  const pallet = usePalletContext();

  return { cases: <Cases />, field: <Field /> }[
    pile.untouched(pallet) ? 'field' : 'cases'
  ];
};

export { Count };
