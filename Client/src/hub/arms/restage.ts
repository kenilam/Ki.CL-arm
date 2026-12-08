import { type Hex, index } from 'arm/grid/hex';
import * as scene from 'arm/hub/scene';
import type { Hub } from 'arm/hub/state';
import { extent } from 'arm/station/world';

/** Tells the arm just moved to `hex` what stands round it from there: the obstacles in its new frame, for its sensors and its station, and its cell as it is, for a simulator that stages it. */
const restage = (hub: Hub, hex: Hex) => {
  const found = hub.stations.get(index(hex));

  if (!found) {
    return;
  }

  const boxes = scene.shifted(hub, hex);
  const cases = Object.values(found.snapshot().cases).map((one) => {
    return { id: one.id, ...extent(one) };
  });

  hub.feed(
    found.id,
    boxes,
    cases,
    scene.pallets(found.layout),
    scene.belts(found.layout)
  );
  found.obstacles(boxes, false);
};

export { restage };
