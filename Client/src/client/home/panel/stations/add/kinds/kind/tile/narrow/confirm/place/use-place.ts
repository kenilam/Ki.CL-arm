import type { ButtonProps } from 'design/components';

import { useHomeContext } from 'arm/client/home/context';

import { useKindContext } from 'arm/client/home/panel/stations/add/kinds/kind/context';
import { useNarrowContext } from 'arm/client/home/panel/stations/add/kinds/kind/tile/narrow/context';

// Placed in the middle of the view, with the panel shut so it's seen landing; one that can't go is told through the bell.
const usePlace = () => {
  const { addStationPart, centreRef, hidePanel } = useHomeContext();
  const { kind } = useKindContext();
  const { close } = useNarrowContext();

  const onClick: ButtonProps['onClick'] = () => {
    void addStationPart({ at: centreRef.current, kind, reveal: false });
    hidePanel();
    close();
  };

  return { onClick };
};

export { usePlace };
