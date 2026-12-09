import type { InputProps } from 'design/components';

const STEPS: Record<string, number> = { ArrowDown: -1, ArrowUp: 1 };

// Enter applies what's typed; an arrow key's step applies at once, between one case and the most the pile holds.
const keys = ({
  commit,
  most,
  send,
  setDraft,
  shown,
}: {
  commit: () => void;
  most: number;
  send: (count: number) => void;
  setDraft: (draft: string | null) => void;
  shown: string;
}) => {
  return {
    onKeyDown: ((event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        commit();

        return;
      }

      if (!(event.key in STEPS)) {
        return;
      }

      event.preventDefault();

      const next = Math.round(Number(shown)) + STEPS[event.key];
      const count = Math.min(Math.max(next, 1), most);

      setDraft(String(count));
      send(count);
    }) satisfies InputProps['onKeyDown'],
  };
};

export { keys };
