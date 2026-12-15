import React from 'react';

import * as arm from 'arm/model/arm';
import type { Description } from 'arm/model/description';

import { Arm } from './arm';
import { Visuals } from './visuals';

type Spec = Description['links'][number];

// A model with meshes of its own draws them; any other is drawn from its URDF visuals.
const MODELS: Record<string, React.FunctionComponent<Pick<Spec, 'name'>>> = {
  arm: Arm,
};

const Meshes: React.FunctionComponent<Pick<Spec, 'name'>> = ({ name }) => {
  const Model = Object.hasOwn(MODELS, arm.MODEL.id)
    ? MODELS[arm.MODEL.id]
    : Visuals;

  return <Model name={name} />;
};

export { Meshes };
