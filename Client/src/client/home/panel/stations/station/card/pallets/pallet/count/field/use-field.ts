import { useState } from 'react';

import type { InputProps } from 'design/components';

import { pile, useHomeContext } from 'arm/client/home/context';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

// Focusing the field selects its pallet, as focusing the pallet's name does. A typed count applies on Enter or on leaving the field, so the digits on the way to it never do; an arrow key's step applies at once. One past what the pile holds is taken as the most it holds.
const STEPS: Record<string, number> = { ArrowDown: -1, ArrowUp: 1 };

const useField = () => {
  const { change, select } = useHomeContext();
  const { at, cases, id } = usePalletContext();
  const { arm } = useStationContext();
  const [draft, setDraft] = useState<string | null>(null);
  const most = pile.capacity({ at });
  const shown = draft ?? String(cases.length);

  const send = (typed: number) => {
    const count = Math.min(Math.max(typed, 1), most);

    if (count === cases.length) {
      return;
    }

    void change({ type: 'count-pallet', id, count });
  };

  const commit = () => {
    const typed = Math.round(Number(draft));

    setDraft(null);

    if (!draft?.trim() || !Number.isFinite(typed)) {
      return;
    }

    send(typed);
  };

  const step = (by: number) => {
    const next = Math.min(Math.max(Math.round(Number(shown)) + by, 1), most);

    setDraft(String(next));
    send(next);
  };

  return {
    max: most,
    min: 1,
    value: shown,
    onBlur: commit satisfies InputProps['onBlur'],
    onFocus: (() => {
      select(id, { from: arm });
    }) satisfies InputProps['onFocus'],
    onChange: ((event: React.ChangeEvent<HTMLInputElement>) => {
      setDraft(event.target.value);
    }) satisfies InputProps['onChange'],
    onKeyDown: ((event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        commit();

        return;
      }

      if (!(event.key in STEPS)) {
        return;
      }

      event.preventDefault();
      step(STEPS[event.key]);
    }) satisfies InputProps['onKeyDown'],
  };
};

export { useField };
