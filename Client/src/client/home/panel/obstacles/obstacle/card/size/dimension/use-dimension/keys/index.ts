import type React from 'react';

import type { limits } from 'arm/client/home/panel/obstacles/obstacle/card/size/dimension/context';

import { stepped } from './stepped';

type Field = React.KeyboardEvent<HTMLInputElement>;
type Limit = ReturnType<typeof limits>;

// An arrow key applies one step at once. It steps from the size last sent, so presses in quick succession, or one right after Enter, each count from the size asked for.
const keys = ({
  apply,
  sentRef,
  draft,
  setDraft,
  commit,
  limit,
}: {
  apply: (typed: string, limit: Limit) => void;
  sentRef: React.RefObject<number | null>;
  draft: string | null;
  setDraft: (draft: string | null) => void;
  commit: () => void;
  limit: Limit;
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
      const asked = stepped(event.key, sentRef.current ?? limit.value);

      if (asked !== null) {
        event.preventDefault();
        apply(String(asked), limit);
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
