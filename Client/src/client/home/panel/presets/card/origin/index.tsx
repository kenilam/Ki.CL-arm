import React from 'react';

import { useParams } from 'design/router';

import { usePresetContext } from 'arm/client/home/panel/presets/context';

import { Resume } from './resume';

const Origin: React.FunctionComponent = () => {
  const { id } = useParams();
  const { origin } = usePresetContext();

  return origin && !!id ? <Resume /> : null;
};

export { Origin };
