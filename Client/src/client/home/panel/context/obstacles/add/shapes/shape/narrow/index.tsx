import React, { useState } from 'react';

import { Tile } from 'arm/client/home/panel/context/obstacles/add/shapes/shape/context';

import { Confirm } from './confirm';

// The tile tapped, then confirmed: the panel fills a small screen, so nothing can be dragged out of it.
const Narrow: React.FunctionComponent = () => {
  const [asking, setAsking] = useState(false);

  return (
    <>
      <Tile
        onClick={() => {
          setAsking(true);
        }}
      />
      <Confirm
        onClose={() => {
          setAsking(false);
        }}
        open={asking}
      />
    </>
  );
};

export { Narrow };
