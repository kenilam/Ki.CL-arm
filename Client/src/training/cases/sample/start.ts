import { create, type Floor } from 'arm/hub';
import type { Thread } from 'arm/station/serve';
import { threaded } from 'arm/station/local';

/** A hub built from `floor` as the page's worker builds one, each arm's station on this thread, with the threads they run on by arm. */
const start = (floor: Floor) => {
  const threads = new Map<string, Thread>();
  const hub = create({
    cells: floor.cells,
    lines: floor.lines,
    obstacles: floor.obstacles,
    connect: (spec) => {
      const { station, thread } = threaded(spec);

      threads.set(spec.id, thread);

      return station;
    },
  });

  hub.block(floor.obstacles ?? [], false);
  floor.cells.forEach(({ hex }) => {
    return hub.load(hex);
  });
  floor.pallets.forEach((target) => {
    return hub.place(target);
  });

  return { hub, threads };
};

export { start };
