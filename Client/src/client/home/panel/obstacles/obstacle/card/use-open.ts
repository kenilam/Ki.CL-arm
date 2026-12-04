import { useEffect, useRef } from 'react';

import type { DetailsProps } from 'design/components';

import { useHomeContext } from 'arm/client/home/context';

import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';

// Open while it's the selected obstacle, and scrolled into view then; opening it selects it, closing it lets go. When it opens while focus is elsewhere in the panel, as on the tile that added it, its summary takes the focus.
const useOpen = () => {
  const { id } = useObstacleContext();
  const { select, selected } = useHomeContext();
  const ref = useRef<HTMLElement>(null);
  const open = selected === id;

  useEffect(() => {
    const card = ref.current;

    if (!open || !card) {
      return;
    }

    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    if (card.closest('[popover]')?.contains(document.activeElement)) {
      card.querySelector('summary')?.focus({ preventScroll: true });
    }
  }, [open]);

  return {
    open,
    ref,
    onToggle: ((event: React.SyntheticEvent<HTMLDetailsElement>) => {
      if (event.currentTarget.open && !open) {
        select(id);

        return;
      }

      if (!event.currentTarget.open && open) {
        select(null);
      }
    }) satisfies DetailsProps['onToggle'],
  };
};

export { useOpen };
