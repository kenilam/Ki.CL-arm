import React from 'react';

import * as hex from 'arm/grid/hex';

import { Drei } from 'arm/three';

import { corners } from 'arm/client/home/stage/scene/corners';
import { Slot } from './slot';

const OUTLINE = corners({ radius: hex.RADIUS });

const Hex: React.FunctionComponent = () => {
  return (
    <group>
      <Drei.Line color='#9a958a' lineWidth={1.5} points={OUTLINE} />
      {hex.SIDES.map((side) => {
        return <Slot key={side} side={side} />;
      })}
    </group>
  );
};

export { Hex };
