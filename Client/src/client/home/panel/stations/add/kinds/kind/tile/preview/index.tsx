import React from 'react';

import { Picture } from 'arm/client/home/panel/stations/picture';

import { useKindContext } from 'arm/client/home/panel/stations/add/kinds/kind/context';

const Preview: React.FunctionComponent = () => {
  const { subject } = useKindContext();

  return <Picture subject={subject} />;
};

export { Preview };
