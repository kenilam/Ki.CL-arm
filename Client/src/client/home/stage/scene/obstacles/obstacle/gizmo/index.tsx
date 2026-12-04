import React from 'react';

import { Drei } from 'arm/three';

import { AXIS_COLORS } from 'arm/client/home/context';

import { useGizmo } from './use-gizmo';

// The selected obstacle's anchors: dragging one moves it along that axis only, never into anything (D69).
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
