import type { useLayout } from 'arm/client/home/context/value/use-layout';

// Every station has a card but the arm at a belt's end, which comes and goes with its belt (D86).
const cards = ({
  stations,
}: Pick<ReturnType<typeof useLayout>, 'stations'>) => {
  return stations.filter(({ layout }) => {
    return !layout.belts.some(({ end }) => {
      return end;
    });
  });
};

export { cards };
