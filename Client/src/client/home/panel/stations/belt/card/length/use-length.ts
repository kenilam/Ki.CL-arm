import { useState } from 'react';

import type { InputProps } from 'design/components';

import { LENGTHS } from 'arm/edits';

import { useHomeContext } from 'arm/client/home/context';

import { useBlocked } from 'arm/client/home/panel/use-blocked';
import { useHint } from 'arm/client/home/panel/use-hint';

import { useBeltContext } from 'arm/client/home/panel/stations/belt/context';

// A typed length applies on Enter or on leaving the field, within the lengths a belt comes in (D108). It's a new belt from the same first cell, so the new one takes the selection once the hub has it; one that can't change stays, and the field flashes (D116).
const useLength = () => {
  const { change, select } = useHomeContext();
  const { id, length } = useBeltContext();
  const blocked = useBlocked();
  const hint = useHint({ id });
  const [draft, setDraft] = useState<string | null>(null);
  const [shortest, longest] = [LENGTHS[0], LENGTHS.at(-1)!];

  const resize = async (wanted: number) => {
    const line = crypto.randomUUID();
    const outcome = await change({
      type: 'length-belt',
      id,
      length: wanted,
      line,
      arm: crypto.randomUUID(),
    });

    if ('reason' in outcome) {
      blocked.flash();

      return;
    }

    select(line, { focus: true });
  };

  const commit = () => {
    const typed = Math.round(Number(draft));

    setDraft(null);

    if (!draft?.trim() || !Number.isFinite(typed)) {
      return;
    }

    const wanted = Math.min(Math.max(typed, shortest), longest);

    if (wanted !== length) {
      void resize(wanted);
    }
  };

  return {
    blocked,
    hint,
    input: {
      max: longest,
      min: shortest,
      value: draft ?? String(length),
      onBlur: commit satisfies InputProps['onBlur'],
      onChange: ((event: React.ChangeEvent<HTMLInputElement>) => {
        setDraft(event.target.value);
      }) satisfies InputProps['onChange'],
      onKeyDown: ((event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
          commit();
        }
      }) satisfies InputProps['onKeyDown'],
    },
  };
};

export { useLength };
