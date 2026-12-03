import { useEffect, useRef } from 'react';

import { useFloorContext } from 'arm/client/home/context';

// When a deleted obstacle's card takes the focus with it, the focus goes to the last card left, or to the card that adds one when none is.
const useRefocus = () => {
  const { obstacles } = useFloorContext();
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

    const cards = ref.current?.querySelectorAll(':scope > li');

    cards?.[cards.length - 1]?.querySelector('summary')?.focus();
  }, [obstacles]);

  return ref;
};

export { useRefocus };
