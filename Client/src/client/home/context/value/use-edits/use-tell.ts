import { useCallback } from 'react';

import { useNotificationContext } from 'notification';

import type { Applied, Change } from 'arm/edits';

import { FLASHED } from './constants';

// Each refusal is a notice of its own, kept in the bell until the visitor dismisses it (D91), unless its control flashes instead (D116).
const useTell = () => {
  const { push } = useNotificationContext();

  return useCallback(
    ({ change, outcome }: { change: Change; outcome: Applied }) => {
      if (!('reason' in outcome) || FLASHED.includes(change.type)) {
        return;
      }

      push({
        id: crypto.randomUUID(),
        level: 'WARNING',
        namespace: 'arm',
        title: { key: 'change_refused', values: {} },
        message: { key: 'refused', values: { context: outcome.reason } },
      });
    },
    [push]
  );
};

export { useTell };
