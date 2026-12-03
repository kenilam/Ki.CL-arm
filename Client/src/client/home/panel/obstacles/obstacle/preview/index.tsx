import React from 'react';

import classNames from 'classnames';

import { ListItem } from 'design/components';

import type { Box } from 'arm/protocol';

import { Fiber } from 'arm/three';

import { CLASS_NAME } from 'arm/constants';

import { useFloorContext } from 'arm/client/home/context';

import './styles.scss';

// The obstacle's shape, turned to show three faces, at its own proportions.
const Preview: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  const box = useFloorContext().obstacles.find((one) => {
    return one.id === id;
  });

  if (!box) {
    return null;
  }

  const size: [number, number, number] = [
    box.max.x - box.min.x,
    box.max.y - box.min.y,
    box.max.z - box.min.z,
  ];
  const zoom = 22 / Math.max(...size);

  return (
    <ListItem>
      <figure
        aria-hidden
        className={classNames(
          `${CLASS_NAME}__preview`,
          'kicl-aspect-ratio-square',
          'kicl-margin-none'
        )}
      >
        <Fiber.Canvas
          camera={{ position: [3, 2.4, 3], zoom }}
          frameloop='demand'
          orthographic
        >
          <ambientLight intensity={0.6} />
          <directionalLight intensity={1.4} position={[2, 4, 3]} />
          <mesh>
            <boxGeometry args={size} />
            <meshStandardMaterial color='#808080' roughness={0.6} />
          </mesh>
        </Fiber.Canvas>
      </figure>
    </ListItem>
  );
};

export { Preview };
