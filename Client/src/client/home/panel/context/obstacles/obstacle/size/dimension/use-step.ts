import type { limits } from './context';
import { stepped } from './stepped';
import type { useApply } from './use-apply';

// An arrow key applies one step at once, and says whether it was one. It steps from the size last sent, so presses in quick succession, or one right after Enter, each count from the size asked for.
const useStep = ({ apply, sentRef }: ReturnType<typeof useApply>) => {
  return (
    event: React.KeyboardEvent<HTMLInputElement>,
    limit: ReturnType<typeof limits>
  ) => {
    const asked = stepped(event.key, sentRef.current ?? limit.value);

    if (asked === null) {
      return false;
    }

    event.preventDefault();
    apply(String(asked), limit);

    return true;
  };
};

export { useStep };
