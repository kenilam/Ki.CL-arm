import React from 'react';

import { usePass } from './use-pass';

const Pass: React.FunctionComponent<{ id: string }> = ({ id }) => {
  usePass({ id });

  return null;
};

export { Pass };
