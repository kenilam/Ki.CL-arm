import React from 'react';

import { useParams } from 'design/router';

import { usePresetContext } from 'arm/client/home/panel/presets/context';

import { Current } from './current';
import { Resume } from './resume';

const VARIANTS = { true: Resume, false: Current };

const Origin: React.FunctionComponent = () => {
  const { id } = useParams();
  const { origin } = usePresetContext();
  const Variant = VARIANTS[String(!!id) as 'true' | 'false'];

  return origin ? <Variant /> : null;
};

export { Origin };
