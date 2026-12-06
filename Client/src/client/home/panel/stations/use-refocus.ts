import { useEffect, useRef } from 'react';

// When the card holding the focus goes, the first card left takes it.
const useRefocus = ({ cards }: { cards: string }) => {
  const ref = useRef<HTMLUListElement>(null);
  const insideRef = useRef(false);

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
    if (!insideRef.current || ref.current?.contains(document.activeElement)) {
      return;
    }

    ref.current?.querySelector('summary')?.focus();
  }, [cards]);

  return ref;
};

export { useRefocus };
