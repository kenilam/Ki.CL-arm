import { slots } from 'arm/client/home/context/value/edits-context/apply/slots';
import type { Known } from 'arm/client/home/context/value/edits-context/apply/types';

// The free slots a pallet already on the floor could stand on, as a new one could (D117, D121); its own is among them.
const pallet = ({ floor, id }: { floor: Known; id: string }) => {
  return slots({
    ...floor,
    targets: floor.targets.filter((one) => {
      return one.id !== id;
    }),
  });
};

export { pallet };
