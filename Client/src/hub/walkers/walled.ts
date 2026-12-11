import type { Hub } from 'arm/hub/state';

/** Says once of a walker walled in, as the floor, which no arm can tell: again only after it has walked and been walled in once more (D188). */
const walled = (hub: Hub) => {
  hub.walkers.forEach(({ id, state }) => {
    if (state !== 'walled') {
      hub.walled.delete(id);

      return;
    }

    if (hub.walled.has(id)) {
      return;
    }

    hub.walled.add(id);
    hub.events.push({
      hex: null,
      arm: null,
      event: {
        type: 'note',
        key: 'walled',
        level: 'warning',
        values: { obstacles: [id] },
      },
    });
  });
};

export { walled };
