import { createContext } from 'react';

import type { Preset, Saved, useHomeContext } from 'arm/client/home/context';

import type { usePlayingContext } from './playing-context';

type Props = Pick<Saved, 'name'> & { preset: Preset };

// The card's preset stands in for the floor's, the one its address names.
type ContextValue = Omit<ReturnType<typeof useHomeContext>, 'preset'> &
  Props &
  ReturnType<typeof usePlayingContext>;

const Context = createContext<ContextValue | null>(null);

export { Context, type Props };
