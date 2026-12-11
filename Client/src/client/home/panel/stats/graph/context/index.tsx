import React, { type PropsWithChildren, useContext } from 'react';

import { Context } from './context';
import { useGraph } from './use-graph';

const GraphProvider: React.FunctionComponent<
  PropsWithChildren<Parameters<typeof useGraph>[0]>
> = ({ children, ...props }) => {
  const value = useGraph(props);

  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useGraphContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useGraphContext needs the GraphProvider around it.');
  }

  return context;
};

export { GraphProvider, useGraphContext };
