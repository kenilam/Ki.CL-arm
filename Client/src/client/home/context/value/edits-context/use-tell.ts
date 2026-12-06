import { useCallback } from 'react';

import { useNotificationContext } from 'notification';

import type { Reason } from './apply';

// Each refusal is a notice of its own, kept in the bell until the visitor dismisses it (D91).
const useTell = () => {
  const { push } = useNotificationContext();

  return useCallback(
    (reason: Reason) => {
      push({
        id: crypto.randomUUID(),
        level: 'WARNING',
        namespace: 'arm',
        title: { key: 'change_refused', values: {} },
        message: { key: 'refused', values: { context: reason } },
      });
    },
    [push]
  );
};

export { useTell };
