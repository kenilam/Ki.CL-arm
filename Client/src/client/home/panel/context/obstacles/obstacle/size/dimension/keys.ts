import type React from 'react';

import type { limits } from './context';
import type { useStep } from './use-step';

type Field = React.KeyboardEvent<HTMLInputElement>;

const keys = ({
  draft,
  setDraft,
  commit,
  step,
  limit,
}: {
  draft: string | null;
  setDraft: (draft: string | null) => void;
  commit: () => void;
  step: ReturnType<typeof useStep>;
  limit: ReturnType<typeof limits>;
}) => {
  return {
    onKeyDownCapture: (event: Field) => {
      if (event.key !== 'Escape' || draft === null || event.defaultPrevented) {
        return;
      }

      event.preventDefault();
      setDraft(null);
    },
    onKeyDown: (event: Field) => {
      if (step(event, limit)) {
        setDraft(null);

        return;
      }

      if (event.key === 'Enter') {
        commit();
      }
    },
  };
};

export { keys };
