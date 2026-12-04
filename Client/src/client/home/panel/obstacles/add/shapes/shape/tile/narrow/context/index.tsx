import React, {
  createContext,
  type PropsWithChildren,
  useContext,
  useState,
} from 'react';

const useAsking = () => {
  const [asking, setAsking] = useState(false);

  return {
    asking,
    ask: () => {
      setAsking(true);
    },
    close: () => {
      setAsking(false);
    },
  };
};

const Context = createContext<ReturnType<typeof useAsking> | null>(null);

const NarrowProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  return <Context.Provider value={useAsking()}>{children}</Context.Provider>;
};

const useNarrowContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useNarrowContext needs the NarrowProvider around it.');
  }

  return context;
};

export { NarrowProvider, useNarrowContext };
