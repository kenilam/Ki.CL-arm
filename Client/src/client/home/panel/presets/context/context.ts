import { createContext } from 'react';

import type { Preset } from 'arm/presets';

import type { Saved, useHomeContext } from 'arm/client/home/context';

import type { usePlaying } from './use-playing';

type Props = Pick<Saved, 'name'> & { preset: Preset };

// The card's preset stands in for the floor's, the one its address names.
type ContextValue = Omit<ReturnType<typeof useHomeContext>, 'preset'> &
  Props &
  ReturnType<typeof usePlaying>;

const Context = createContext<ContextValue | null>(null);

export { Context, type Props };
