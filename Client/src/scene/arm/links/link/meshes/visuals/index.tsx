import React from 'react';

import * as arm from 'arm/model/arm';
import type { Description } from 'arm/model/description';

import { identify } from './identify';
import { Visual } from './visual';

type Spec = Description['links'][number];

const Visuals: React.FunctionComponent<Pick<Spec, 'name'>> = ({ name }) => {
  const link = arm.MODEL.links.find((one) => {
    return one.name === name;
  });

  return (link?.visual ?? []).map((visual) => {
    const id = identify({ name, visual });

    return <Visual id={id} key={id} />;
  });
};

export { Visuals };
