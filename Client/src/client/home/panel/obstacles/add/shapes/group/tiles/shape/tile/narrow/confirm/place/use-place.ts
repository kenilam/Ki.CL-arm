import type { ButtonProps } from 'design/components';

import { sized } from 'arm/client/home/shapes';
import { useHomeContext } from 'arm/client/home/context';

import { useShapeContext } from 'arm/client/home/panel/obstacles/add/shapes/group/tiles/shape/context';
import { useNarrowContext } from 'arm/client/home/panel/obstacles/add/shapes/group/tiles/shape/tile/narrow/context';

const usePlace = () => {
  const { addObstacle, centreRef, hidePanel, obstacles } = useHomeContext();
  const { name, size } = useShapeContext();
  const { close } = useNarrowContext();

  const onClick: ButtonProps['onClick'] = () => {
    if (
      addObstacle({
        at: centreRef.current,
        box: sized({ obstacles, shape: name, size }),
        reveal: false,
      })
    ) {
      hidePanel();
    }

    close();
  };

  return { onClick };
};

export { usePlace };
