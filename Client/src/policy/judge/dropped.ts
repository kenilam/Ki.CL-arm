import type { Side } from 'arm/physics';

import type { Given } from './types';

/**
 * Whether the valve let the goal's case go with nothing under it (D393): on
 * the reading after a release, no contact pairs that case with the pile.
 */
const dropped = ({
  contacts,
  event,
}: {
  contacts: Side[][];
  event: Given['event'];
}) => {
  return (
    event === 'release' &&
    !contacts.some((pair) => {
      const kinds = pair.map(({ kind }) => {
        return kind;
      });

      return kinds.includes('goal') && kinds.includes('pile');
    })
  );
};

export { dropped };
