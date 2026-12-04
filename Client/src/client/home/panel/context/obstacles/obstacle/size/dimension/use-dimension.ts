import { useState } from 'react';

import type { Box } from 'arm/protocol';

import { useHomeContext } from 'arm/client/home/context';

import { useFlash } from 'arm/client/home/panel/context/obstacles/context';

import { type Dimension, limits, MIN } from './context';
import { useApply } from './use-apply';
import { useReach } from './use-reach';
import { keys } from './keys';
import { useStep } from './use-step';

// A typed number applies on Enter or on leaving the field, so the digits on the way to it never do.
const useDimension = ({
  dimension,
  id,
}: Pick<Box, 'id'> & { dimension: Dimension }) => {
  const { obstacles } = useHomeContext();
  const blocked = useFlash();
  const [draft, setDraft] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const box = obstacles.find((one) => {
    return one.id === id;
  });
  const applying = useApply({ box, flash: blocked.flash });
  const reach = useReach({ box, dimension, focused });
  const step = useStep(applying);

  if (!box) {
    return null;
  }

  const limit = limits(box, dimension, reach);
  const size = String(Number(limit.value.toFixed(2)));
  const commit = () => {
    if (draft !== null) {
      applying.apply(draft, limit);
    }

    setDraft(null);
  };

  return {
    blocked,
    input: {
      value: draft ?? size,
      max: limit.max,
      min: MIN,
      onFocus: () => {
        setFocused(true);
      },
      onBlur: () => {
        setFocused(false);
        commit();
      },
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
        setDraft(event.target.value);
      },
      ...keys({ draft, setDraft, commit, step, limit }),
    },
  };
};

export { useDimension };
