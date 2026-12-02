import { type Hex, index } from 'arm/grid/hex';
import * as scene from 'arm/hub/scene';
import type { Hub } from 'arm/hub/state';

/** Starts the arm in `hex` over on the floor as it stands, alarm off. */
const load = (hub: Hub, hex: Hex) => {
  const found = hub.stations.get(index(hex));

  if (!found) {
    return;
  }

  hub.alarms.delete(found.id);
  // The cell as the new floor has it, with no cases yet: a simulator staging it drops whatever the floor
  // before left standing there, which under the same ids would pass for this floor's cases.
  hub.feed(
    found.id,
    scene.shifted(hub, hex),
    [],
    scene.pallets(found.layout),
    scene.belts(found.layout)
  );
  found.load(scene.shifted(hub, hex));
};

export { load };
