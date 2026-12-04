import React from 'react';

import type { Part } from 'arm/client/home/stage/scene/lines/line/belt/parts';

import { Mesh } from 'arm/client/home/stage/scene/lines/line/belt/part/mesh';
import { PartProvider } from 'arm/client/home/stage/scene/lines/line/belt/part/context';

const Box: React.FunctionComponent<Part> = (props) => {
  return (
    <PartProvider {...props} turn={0}>
      <Mesh>
        <boxGeometry args={props.size} />
      </Mesh>
    </PartProvider>
  );
};

export { Box };
