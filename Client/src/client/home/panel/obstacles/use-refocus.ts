import { useEffect, useRef } from 'react';

import { useFloorContext } from 'arm/client/home/context';

// When a deleted obstacle's card takes the focus with it, the newest obstacle left, at the top, is selected and its card takes the focus, or the card that adds one when none is left.
const useRefocus = () => {
  const { obstacles, select } = useFloorContext();
  const ref = useRef<HTMLUListElement>(null);
  const insideRef = useRef(false);
  const countRef = useRef(obstacles.length);

  useEffect(() => {
    const track = (event: FocusEvent) => {
      insideRef.current = !!ref.current?.contains(event.target as Node);
    };

    document.addEventListener('focusin', track);

    return () => {
      document.removeEventListener('focusin', track);
    };
  }, []);

  useEffect(() => {
    const shrank = obstacles.length < countRef.current;
    const lost = !ref.current?.contains(document.activeElement);

    countRef.current = obstacles.length;

    if (!shrank || !lost || !insideRef.current) {
      return;
    }

    const last = obstacles.at(-1);
    const cards = ref.current?.querySelectorAll(':scope > li');

    if (last) {
      select(last.id, { reveal: false });
    }

    cards?.[last ? 1 : 0]?.querySelector('summary')?.focus();
  }, [obstacles, select]);

  return ref;
};

export { useRefocus };
