import React from 'react';

import * as arm from 'arm/model/arm';

import { identify } from './identify';
import { Visual } from './visual';

const Visuals: React.FunctionComponent<{ name: string }> = ({ name }) => {
  const link = arm.MODEL.links.find((one) => {
    return one.name === name;
  });

  return (link?.visual ?? []).map((visual) => {
    const id = identify({ name, visual });

    return <Visual id={id} key={id} />;
  });
};

export { Visuals };
