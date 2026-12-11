import React from 'react';

import { Text } from 'design/components';

import { Measure } from 'arm/client/home/measure';

// A measure's name, then its figures, in small mono text: the figures keep their width as they change, and one face keeps the line no taller than the button's own.
const Figure: React.FunctionComponent<{
  figure: {
    kind: React.ComponentProps<typeof Measure>['kind'];
    values: string[];
  };
}> = ({ figure }) => {
  return (
    <Text className='kicl-font-family-mono' dense is='span' lookLike='small'>
      <Measure kind={figure.kind} /> {figure.values.join(' ')}
    </Text>
  );
};

export { Figure };
