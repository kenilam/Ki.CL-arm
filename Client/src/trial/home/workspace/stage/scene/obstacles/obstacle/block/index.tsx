import React from 'react';

// Three
import type { Fiber } from 'arm/three';

// Context
import { useStageContext } from 'arm/trial/home/workspace/stage/context';

// Partials
import { useGlow } from 'arm/trial/home/workspace/stage/scene/obstacles/obstacle/use-glow';
import { useSize } from 'arm/trial/home/workspace/stage/scene/obstacles/obstacle/use-size';

// Spec
import { DRAG } from 'arm/trial/home/workspace/context';
import type { Solid } from 'arm/trial/home/workspace/context';

// Constants

type Props = Pick<Solid, 'id'>;

/** The obstacle as drawn. Clicking it selects it, or lets go of it when it's selected. */
const Block: React.FunctionComponent<Props> = ({ id }) => {
  const { select, selected } = useStageContext();
  const material = useGlow(id);
  const size = useSize(id);

  const pick = (event: Fiber.ThreeEvent<MouseEvent>) => {
    event.stopPropagation();

    // A drag to turn the view that ends on it isn't a click on it.
    if (event.delta <= DRAG) {
      select(selected === id ? null : id);
    }
  };

  return (
    <mesh
      castShadow
      material={material}
      onClick={pick}
      onPointerOut={() => {
        return (document.body.style.cursor = '');
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      receiveShadow
    >
      <boxGeometry args={size} />
    </mesh>
  );
};

export { Block };
