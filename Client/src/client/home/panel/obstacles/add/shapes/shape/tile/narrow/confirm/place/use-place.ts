import type { ButtonProps } from 'design/components';

import { sized } from 'arm/client/home/shapes';
import { useHomeContext } from 'arm/client/home/context';

import { useShapeContext } from 'arm/client/home/panel/obstacles/add/shapes/shape/context';
import { useNarrowContext } from 'arm/client/home/panel/obstacles/add/shapes/shape/tile/narrow/context';

// The obstacle goes to the free place nearest the centre of the view, and the panel closes so it shows.
const usePlace = () => {
  const { add, centreRef, hidePanel, obstacles } = useHomeContext();
  const { name, size } = useShapeContext();
  const { close } = useNarrowContext();

  const onClick: ButtonProps['onClick'] = () => {
    if (
      add({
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
