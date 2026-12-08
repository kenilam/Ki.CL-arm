import { useEffect, useRef } from 'react';

import type { DetailsProps } from 'design/components';

import { useHomeContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

// Open while its arm or one of its own pallets is selected, or a pallet it shares that was picked in this card, and scrolled into view then; opening it, or tabbing to its summary, selects its arm, so Tab reaches its pallets; closing it lets go. When it opens while focus is elsewhere in the panel, as on the tile that added it, its summary takes the focus.
const useOpen = () => {
  const { arm, own, pallets } = useStationContext();
  const { release, select, selected, selectedFrom } = useHomeContext();
  const ref = useRef<HTMLElement>(null);
  // A pallet picked in a station's card keeps that card open; one picked anywhere else opens the station whose cell it stands on.
  const held = { mine: pallets, theirs: [], unpicked: own }[
    selectedFrom ? (selectedFrom === arm ? 'mine' : 'theirs') : 'unpicked'
  ];
  const open =
    selected === arm ||
    held.some(({ id }) => {
      return id === selected;
    });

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
        select(arm);

        return;
      }

      if (!event.currentTarget.open && open) {
        release([
          arm,
          ...pallets.map(({ id }) => {
            return id;
          }),
        ]);
      }
    }) satisfies DetailsProps['onToggle'],
    onFocus: ((event: React.FocusEvent<HTMLDetailsElement>) => {
      const summary = event.currentTarget.querySelector(':scope > summary');

      if (
        selected === arm ||
        event.target !== summary ||
        !summary.matches(':focus-visible')
      ) {
        return;
      }

      select(arm);
    }) satisfies DetailsProps['onFocus'],
  };
};

export { useOpen };
