import { settled } from './base';

/** The release's edges (D393): the case let go on the pile, let go with nothing under it, and let go as a link touches the pile, which names the touch. */
const dropped = () => {
  return [
    {
      name: 'dropped-in',
      input: settled({
        event: 'release',
        reading: { contacts: [[{ kind: 'goal' }, { kind: 'pile' }]] },
      }),
    },
    { name: 'dropped-out', input: settled({ event: 'release' }) },
    {
      name: 'dropped-touch',
      input: settled({
        event: 'release',
        reading: { contacts: [[{ kind: 'arm' }, { kind: 'pile' }]] },
      }),
    },
  ];
};

export { dropped };
