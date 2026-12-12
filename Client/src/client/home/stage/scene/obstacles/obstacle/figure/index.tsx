import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

import { FigureProvider } from './context';
import { Follow } from './follow';
import { Path } from './path';
import { Person } from './person';

// A walker is drawn as a person where it walks, not where it was put, with its way shown and the view following it while it's selected (D188).
const Figure: React.FunctionComponent = () => {
  const { selected } = useHomeContext();
  const { box } = useObstacleContext();

  return (
    <FigureProvider>
      <Person />
      {box && selected === box.id ? (
        <>
          <Path />
          <Follow />
        </>
      ) : null}
    </FigureProvider>
  );
};

export { Figure };
