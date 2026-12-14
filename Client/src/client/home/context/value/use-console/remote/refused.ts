import { CombinedGraphQLErrors } from '@apollo/client';

import type { Kind } from './constants';

const REASONS = ['busy', 'full'] as const satisfies Kind[];

/** How a refused reservation ends remote mode: the subgraph's reason as it is, or unreachable (D212). */
const refused = ({ error }: { error: unknown }): Kind => {
  const [first] = CombinedGraphQLErrors.is(error) ? error.errors : [];
  const reason = first?.extensions?.reason;
  const known = REASONS.find((kind) => {
    return kind === reason;
  });

  return known ?? 'unreachable';
};

export { refused };
