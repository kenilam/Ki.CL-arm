import type { Target } from 'arm/hub/board';

/** The board, as far as the page needs to tell it apart from last time. */
const stamp = (targets: Target[]) => {
  return targets
    .map(({ id, version, claimed, queue }) => {
      return `${id}:${version}:${claimed}:${queue.length}`;
    })
    .join('|');
};

export { stamp };
