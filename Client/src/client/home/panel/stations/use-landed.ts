import { useEffect } from 'react';

import { useHomeContext } from 'arm/client/home/context';

// A card takes the focus once what it shows has landed, which scrolls it into view and selects it.
const useLanded = ({ focus, id }: { focus: () => void; id: string }) => {
  const { landing, select } = useHomeContext();
  const landed = landing === id;

  useEffect(() => {
    if (!landed) {
      return;
    }

    // Landing can open the sheet in the same render, and opening focuses its first control, so the card takes the focus a frame later.
    const frame = requestAnimationFrame(() => {
      focus();
      select(id);
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [focus, id, landed, select]);
};

export { useLanded };
