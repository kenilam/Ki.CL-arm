import { useEffect, useRef } from 'react';

import type { Box } from 'arm/protocol';

import { useFloorContext } from 'arm/client/home/context';

// Open while it's the selected obstacle, and scrolled into view then; opening it selects it, closing it lets go.
const useOpen = ({ id }: Pick<Box, 'id'>) => {
  const { select, selected } = useFloorContext();
  const ref = useRef<HTMLElement>(null);
  const open = selected === id;

  useEffect(() => {
    if (open) {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [open]);

  return {
    open,
    ref,
    onToggle: (event: React.SyntheticEvent<HTMLDetailsElement>) => {
      if (event.currentTarget.open && !open) {
        select(id);

        return;
      }

      if (!event.currentTarget.open && open) {
        select(null);
      }
    },
  };
};

export { useOpen };
