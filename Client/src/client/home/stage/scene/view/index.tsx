import React from 'react';

import { Drei } from 'arm/three';

import { fit, Lights } from 'arm/scene';

import { useCentre } from './use-centre';
import { useFit } from './use-fit';
import { useFocus } from './use-focus';
import { useInsets } from './use-insets';
import { useShift } from './use-shift';
import { useTrack } from './use-track';

const START: [number, number, number] = [2, 8, -13];

const View: React.FunctionComponent = () => {
  const at = useCentre();
  const fov = fit.useFov();
  const insetsRef = useInsets();

  useShift({ insetsRef });
  useFit({ insetsRef });
  useFocus({ insetsRef });
  useTrack();

  return (
    <>
      <Drei.PerspectiveCamera fov={fov} makeDefault position={START} />
      <Drei.OrbitControls
        dampingFactor={0.08}
        enableDamping
        makeDefault
        maxPolarAngle={Math.PI / 2 - 0.05}
        minDistance={3}
        screenSpacePanning={false}
        zoomToCursor
      />
      <Lights at={at} />
    </>
  );
};

export { View };
