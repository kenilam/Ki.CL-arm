import type { InputProps } from 'design/components';

import type { limits } from 'arm/client/home/panel/obstacles/obstacle/card/size/dimension/limits';

import { stepped } from './stepped';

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
  apply: (arg: { typed: string; limit: Limit }) => void;
  sentRef: { current: number | null };
  draft: string | null;
  setDraft: (draft: string | null) => void;
  commit: () => void;
  limit: Limit;
}) => {
  return {
    onKeyDownCapture: ((event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key !== 'Escape' || draft === null || event.defaultPrevented) {
        return;
      }

      event.preventDefault();
      setDraft(null);
    }) satisfies InputProps['onKeyDownCapture'],
    onKeyDown: ((event: React.KeyboardEvent<HTMLInputElement>) => {
      const asked = stepped({
        key: event.key,
        from: sentRef.current ?? limit.value,
      });

      if (asked !== null) {
        event.preventDefault();
        apply({ typed: String(asked), limit });
        setDraft(null);

        return;
      }

      if (event.key === 'Enter') {
        commit();
      }
    }) satisfies InputProps['onKeyDown'],
  };
};

export { keys };
