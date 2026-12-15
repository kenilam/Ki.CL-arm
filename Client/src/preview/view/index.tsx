import React from 'react';

import { Drei } from 'arm/three';

import { fit } from 'arm/scene';

import { useAim } from './use-aim';

const View: React.FunctionComponent = () => {
  const fov = fit.useFov();

  useAim();

  return <Drei.PerspectiveCamera fov={fov} makeDefault />;
};

export { View };
