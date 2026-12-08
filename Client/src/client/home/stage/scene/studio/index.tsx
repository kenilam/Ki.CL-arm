import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { Shot } from './shot';

// One picture at a time, each drawn by the floor's own renderer and handed to the panel (D114).
const Studio: React.FunctionComponent = () => {
  const subject = useHomeContext().wanted[0];

  return subject ? (
    <Shot key={JSON.stringify(subject)} subject={subject} />
  ) : null;
};

export { Studio };
