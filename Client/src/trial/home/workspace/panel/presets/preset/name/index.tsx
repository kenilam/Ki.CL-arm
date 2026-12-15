import React from 'react';

import { CardTitle } from 'design/components';

import { useName } from 'arm/trial/home/workspace/panel/presets/preset/use-name';

import type * as Spec from 'arm/trial/home/spec';

type Props = Pick<Spec.Preset, 'id'>;

const Name: React.FunctionComponent<Props> = ({ id }) => {
  const name = useName(id);

  return <CardTitle is='span'>{name}</CardTitle>;
};

export { Name };
