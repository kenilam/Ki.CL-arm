import React from 'react';

import { Drei } from 'arm/three';

import { AXIS_COLORS } from 'arm/client/home/axes';

import { useGizmo } from './use-gizmo';

const Gizmo: React.FunctionComponent = () => {
  const { shown, matrix, onDrag, onDragEnd, onDragStart } = useGizmo();

  return shown && matrix ? (
    <Drei.PivotControls
      autoTransform={false}
      axisColors={[AXIS_COLORS.x, AXIS_COLORS.y, AXIS_COLORS.z]}
      disableRotations
      disableScaling
      disableSliders
      fixed
      matrix={matrix}
      onDrag={onDrag}
      onDragEnd={onDragEnd}
      onDragStart={onDragStart}
      renderOrder={2}
      scale={90}
      userData={{ anchor: true }}
    />
  ) : null;
};

export { Gizmo };
