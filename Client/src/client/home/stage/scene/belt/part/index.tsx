import React from 'react';

import { useBeltContext } from 'arm/client/home/stage/scene/belt/context';
import {
  type Part as Spec,
  parts,
} from 'arm/client/home/stage/scene/belt/parts';

import { Box } from './box';
import { Roller } from './roller';

const VARIANTS = { box: Box, roller: Roller };

const Part: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const part = parts(useBeltContext()).find((one) => {
    return one.id === id;
  });

  if (!part) {
    return null;
  }

  const Variant = VARIANTS[part.shape];

  return <Variant {...part} />;
};

export { Part };
