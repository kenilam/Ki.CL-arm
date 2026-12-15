import React, { useContext, type PropsWithChildren } from 'react';

import { Context } from './context';
import { useValue } from './use-value';

// What the cell is built from sits above the cell itself, so it outlives each run.
const WorkspaceProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  return <Context.Provider value={useValue()}>{children}</Context.Provider>;
};

const useWorkspaceContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error(
      'useWorkspaceContext needs the WorkspaceProvider around it.'
    );
  }

  return context;
};

export { WorkspaceProvider, useWorkspaceContext };

export { BASE, GRIPPER, LINK, PLATE, SIDE } from './arm';
export { collides } from './body';
export type { Box } from './box';
export { conduct } from './conductor';
export { aim, frames, place } from './frames';
export {
  HOME,
  bearing,
  forward,
  solve,
  step,
  type Joints,
  type Point,
} from './kinematics';
export { BUFFER, CONVEYOR, DRAG, INCOMING, PALLET } from './layout';
export { CEILING, SHAPES, SHAPE_TYPE, STEP, type Shape } from './obstacles';
export { later } from './planners';
export { CONE, RANGE, SENSORS, type Sensor } from './sensors';
export type { Solid } from './solid';
export { stack } from './stack';
export { vision } from './vision';
export { world } from './world';
