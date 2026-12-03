import { useEffect, useRef } from 'react';

import type { Box } from 'arm/protocol';

import { type limits, MIN } from './limits';
import { stepped } from './stepped';
import type { useApply } from './use-apply';

type Props = { apply: ReturnType<typeof useApply>; box?: Box };

// An arrow key applies one step at once, and says whether it was one. What it last sent is kept until the hub's answer arrives, so presses in quick succession each add a step.
const useStep = ({ apply, box }: Props) => {
  const sentRef = useRef<number | null>(null);

  useEffect(() => {
    sentRef.current = null;
  }, [box]);

  return (
    event: React.KeyboardEvent<HTMLInputElement>,
    limit: ReturnType<typeof limits>
  ) => {
    const asked = stepped(event.key, sentRef.current ?? limit.value);

    if (asked === null) {
      return false;
    }

    event.preventDefault();
    sentRef.current = Math.min(limit.max, Math.max(MIN, asked));
    apply(String(asked), limit);

    return true;
  };
};

export { useStep };
