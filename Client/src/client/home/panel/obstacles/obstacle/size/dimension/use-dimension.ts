import { useState } from 'react';

import type { Box } from 'arm/protocol';

import { useFloorContext } from 'arm/client/home/context';

import { useFlash } from 'arm/client/home/panel/obstacles/context';

import { type Dimension, limits, MIN } from './limits';
import { useApply } from './use-apply';
import { useReach } from './use-reach';
import { useStep } from './use-step';

// One size of the obstacle, in metres, within its limits and the room round it. A press of an arrow key applies at once; a typed number applies on Enter or on leaving the field, so the digits on the way to it never do. A blocked size flashes the field, which then shows the obstacle's own size.
const useDimension = ({
  dimension,
  id,
}: Pick<Box, 'id'> & { dimension: Dimension }) => {
  const { obstacles } = useFloorContext();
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
      onKeyDownCapture: (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (
          event.key === 'Escape' &&
          draft !== null &&
          !event.defaultPrevented
        ) {
          event.preventDefault();
          setDraft(null);
        }
      },
      onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (step(event, limit)) {
          setDraft(null);

          return;
        }

        if (event.key === 'Enter') {
          commit();
        }
      },
    },
  };
};

export { useDimension };
