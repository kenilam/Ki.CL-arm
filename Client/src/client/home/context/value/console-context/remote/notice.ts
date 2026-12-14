import { LEVELS, type Kind } from './constants';

/** One notice a kind, so a second of a kind replaces the first in the bell (D212). */
const notice = ({ kind }: { kind: Kind }) => {
  return {
    id: `arm-remote-${kind}`,
    level: LEVELS[kind],
    namespace: 'arm',
    title: { key: 'remote_title', values: { context: kind } },
    message: { key: 'remote_message', values: { context: kind } },
  };
};

export { notice };
