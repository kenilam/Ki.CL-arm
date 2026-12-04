import React from 'react';

import { usePresetContext } from 'arm/client/home/panel/presets/context';

import { Restart } from './restart';
import { Start } from './start';

const VARIANTS = { true: Restart, false: Start };

const Play: React.FunctionComponent = () => {
  const Variant =
    VARIANTS[String(usePresetContext().playing) as 'true' | 'false'];

  return <Variant />;
};

export { Play };
