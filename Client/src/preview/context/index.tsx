import React, { type PropsWithChildren, useContext } from 'react';

import { useResizeObserver } from 'design/hooks';

import { Context } from './context';

// The rooms the page keeps below the preview and beside it, each watched on an element it sizes.
const PreviewProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const below = useResizeObserver<HTMLDivElement>();
  const beside = useResizeObserver<HTMLDivElement>();

  return (
    <Context.Provider value={{ below, beside }}>{children}</Context.Provider>
  );
};

const usePreviewContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('usePreviewContext needs the PreviewProvider around it.');
  }

  return context;
};

export { PreviewProvider, usePreviewContext };
