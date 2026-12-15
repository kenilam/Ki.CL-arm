import React from 'react';

import * as Drawn from 'arm/scene';

import { LINES } from 'arm/preview/floor';

const Belt: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const line = LINES.find((one) => {
    return one.id === id;
  });

  return line ? (
    <Drawn.BeltProvider line={line}>
      <Drawn.Belt />
    </Drawn.BeltProvider>
  ) : null;
};

export { Belt };
