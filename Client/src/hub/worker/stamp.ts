import type { Target } from 'arm/hub/board';

/** The board, as far as the page needs to tell it apart from last time. */
const stamp = (targets: Target[]) => {
  return targets
    .map(({ cases, claimed, id, queue, version }) => {
      return `${id}:${version}:${claimed}:${queue.length}:${cases.length}`;
    })
    .join('|');
};

export { stamp };
