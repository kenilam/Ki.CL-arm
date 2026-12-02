import type { Hub } from 'arm/hub/state';

/** Off its pallet for good: no plan lists case `id` any more. */
const forget = (hub: Hub, id: string) => {
  hub.targets.forEach((target) => {
    target.queue = target.queue.filter((one) => {
      return one !== id;
    });
    target.cases = target.cases.filter((one) => {
      return one.id !== id;
    });
  });
};

export { forget };
