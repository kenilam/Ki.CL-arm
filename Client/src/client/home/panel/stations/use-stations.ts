import { useHomeContext } from 'arm/client/home/context';

import { cards } from './cards';
import { useRefocus } from './use-refocus';
import { useSegment } from './use-segment';

// The stations or the belts, newest first.
const useStations = () => {
  const home = useHomeContext();
  const { segment, setSegment } = useSegment();
  const IDS = {
    stations: cards(home).map(({ arm }) => {
      return arm;
    }),
    belts: home.structure.lines.map(({ id }) => {
      return id;
    }),
  };
  const ids = IDS[segment].toReversed();

  return { ids, ref: useRefocus({ cards: ids.join() }), segment, setSegment };
};

export { useStations };
