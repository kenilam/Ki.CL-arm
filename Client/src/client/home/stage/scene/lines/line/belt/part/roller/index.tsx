import React from 'react';

import type { Part } from 'arm/client/home/stage/scene/lines/line/belt/parts';

import { Mesh } from 'arm/client/home/stage/scene/lines/line/belt/part/mesh';
import { PartProvider } from 'arm/client/home/stage/scene/lines/line/belt/part/context';

// three's cylinder stands on its y axis; a roller lies across the belt.
const Roller: React.FunctionComponent<Part> = (props) => {
  const [radius, width] = props.size;

  return (
    <PartProvider {...props} turn={Math.PI / 2}>
      <Mesh>
        <cylinderGeometry args={[radius, radius, width, 20]} />
      </Mesh>
    </PartProvider>
  );
};

export { Roller };
