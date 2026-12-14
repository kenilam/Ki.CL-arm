import { useState } from 'react';

import type { InputProps } from 'design/components';

import { useHomeContext } from 'arm/client/home/context';

import { useBlocked } from 'arm/client/home/panel/use-blocked';
import { useHint } from 'arm/client/home/panel/use-hint';

import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';

import { dimensionsOf } from 'arm/client/home/panel/obstacles/obstacle/card/size/dimensions';

import {
  type Dimension,
  limits,
} from 'arm/client/home/panel/obstacles/obstacle/card/size/dimension/limits';
import { useApply } from './use-apply';
import { keys } from './keys';
import { useReach } from './use-reach';

// A typed number applies on Enter or on leaving the field, so the digits on the way to it never do. The first size's hint shows when the obstacle is selected (D145).
const useDimension = ({ dimension }: { dimension: Dimension }) => {
  const { id, shape } = useObstacleContext();
  const { obstacles, standing } = useHomeContext();
  const blocked = useBlocked();
  const hint = useHint({
    id: dimensionsOf({ shape })[0] === dimension ? id : undefined,
  });
  const [draft, setDraft] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const box = obstacles.find((one) => {
    return one.id === id;
  });
  const stands = box ? standing(box) : undefined;
  const applying = useApply({ box, flash: blocked.flash });
  const reach = useReach({ box: stands, dimension, focused });

  if (!box || !stands) {
    return null;
  }

  const limit = limits({ box, standing: stands, dimension, reach });
  const size = String(Number(limit.value.toFixed(2)));
  const commit = () => {
    if (draft !== null) {
      applying.apply({ typed: draft, limit });
    }

    setDraft(null);
  };

  return {
    blocked,
    hint,
    input: {
      value: draft ?? size,
      max: limit.max,
      min: limit.min,
      onFocus: (() => {
        setFocused(true);
      }) satisfies InputProps['onFocus'],
      onBlur: (() => {
        setFocused(false);
        commit();
      }) satisfies InputProps['onBlur'],
      onChange: ((event: React.ChangeEvent<HTMLInputElement>) => {
        setDraft(event.target.value);
      }) satisfies InputProps['onChange'],
      ...keys({ ...applying, draft, setDraft, commit, limit }),
    },
  };
};

export { useDimension };
