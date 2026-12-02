import * as scene from 'arm/hub/scene';
import type { Hub } from 'arm/hub/state';
import { extent } from 'arm/station/world';

/** Greets `arm` again, as at load: its scene, then stop, reset and rest. For an arm that restarted under a running hub. */
const wake = (hub: Hub, arm: string) => {
  const found = [...hub.stations.values()].find(({ id }) => {
    return id === arm;
  });

  if (!found) {
    return;
  }

  const cases = Object.values(found.snapshot().cases).map((one) => {
    return {
      id: one.id,
      ...extent(one),
    };
  });

  hub.feed(
    arm,
    scene.shifted(hub, found.hex),
    cases,
    scene.pallets(found.layout),
    scene.belts(found.layout)
  );
  found.wake();
};

export { wake };
