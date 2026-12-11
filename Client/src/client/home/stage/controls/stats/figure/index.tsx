import React from 'react';

import { Measure } from 'arm/client/home/measure';

// A measure's name, then its figures in the mono face, so they keep their width as they change. Each is its own item in the button's row, so the two faces don't make the line taller than the button's own.
const Figure: React.FunctionComponent<{
  figure: {
    kind: React.ComponentProps<typeof Measure>['kind'];
    values: string[];
  };
}> = ({ figure }) => {
  return (
    <>
      <Measure kind={figure.kind} />
      <span className='kicl-font-family-mono'>{figure.values.join(' ')}</span>
    </>
  );
};

export { Figure };
