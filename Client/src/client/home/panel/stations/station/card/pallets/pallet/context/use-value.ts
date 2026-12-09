import { useTranslation } from 'design/hooks';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

// Named by its place in its station's card, so a pallet shared by two stations has a name in each.
const useValue = ({ id }: { id: string }) => {
  const { t } = useTranslation('arm');
  const { pallets } = useStationContext();
  const number =
    pallets.findIndex((one) => {
      return one.id === id;
    }) + 1;

  return { ...pallets[number - 1], name: t('pallet_name', { number }) };
};

export { useValue };
