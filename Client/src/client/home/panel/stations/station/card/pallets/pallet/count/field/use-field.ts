import { useState } from 'react';

import type { InputProps } from 'design/components';

import { pile, useHomeContext } from 'arm/client/home/context';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';

// A typed count applies on Enter or on leaving the field, so the digits on the way to it never do; one past what the pile holds is taken as the most it holds.
const useField = () => {
  const { change } = useHomeContext();
  const { at, cases, id } = usePalletContext();
  const [draft, setDraft] = useState<string | null>(null);
  const most = pile.capacity({ at });

  const commit = () => {
    const typed = Math.round(Number(draft));

    setDraft(null);

    if (!draft?.trim() || !Number.isFinite(typed)) {
      return;
    }

    const count = Math.min(Math.max(typed, 1), most);

    if (count === cases.length) {
      return;
    }

    change({ type: 'count-pallet', id, count });
  };

  return {
    max: most,
    min: 1,
    value: draft ?? String(cases.length),
    onBlur: commit satisfies InputProps['onBlur'],
    onChange: ((event: React.ChangeEvent<HTMLInputElement>) => {
      setDraft(event.target.value);
    }) satisfies InputProps['onChange'],
    onKeyDown: ((event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        commit();
      }
    }) satisfies InputProps['onKeyDown'],
  };
};

export { useField };
