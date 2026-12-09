import { useHomeContext } from 'arm/client/home/context';

import { useTitle } from 'arm/client/home/panel/stations/use-title';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

// Edged while the pallet is selected, as an obstacle's card is; its name selects it from this station.
const useCard = () => {
  const { id } = usePalletContext();
  const { arm } = useStationContext();
  const { selected } = useHomeContext();

  return { selected: selected === id, title: useTitle({ from: arm, id }) };
};

export { useCard };
