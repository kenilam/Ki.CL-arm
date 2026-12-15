import { useState } from 'react';

import type { InputProps } from 'design/components';

import * as pile from 'arm/pile';

import { useHomeContext } from 'arm/client/home/context';

import { useHint } from 'arm/client/home/panel/use-hint';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

import { keys } from './keys';

// Focusing the field selects its pallet, as focusing the pallet's name does. A typed count applies on Enter or on leaving the field, so the digits on the way to it never do. One past what the pile holds is taken as the most it holds. Its hint shows when the pallet is selected (D145).
const useField = () => {
  const { change, select } = useHomeContext();
  const { cases, id, seed } = usePalletContext();
  const { arm } = useStationContext();
  const [draft, setDraft] = useState<string | null>(null);
  const hint = useHint({ id });
  const most = pile.capacity({ id, seed });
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

  return {
    hint,
    input: {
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
      ...keys({ commit, most, send, setDraft, shown }),
    },
  };
};

export { useField };
