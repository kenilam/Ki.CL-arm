import type { Link } from 'arm/protocol';
import * as scene from 'arm/hub/scene';
import type { Hub } from 'arm/hub/state';

/** Puts `arm` on `to` instead of the link it has now, at once. The new arm hears of the cell's obstacles first. */
const relink = (hub: Hub, arm: string, to: Link) => {
  const found = [...hub.stations.values()].find(({ id }) => {
    return id === arm;
  });

  if (!found) {
    return;
  }

  hub.feed(arm, scene.shifted(hub, found.hex));
  found.relink(to);
};

export { relink };
