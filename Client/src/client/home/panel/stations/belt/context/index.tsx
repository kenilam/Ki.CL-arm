import React, {
  createContext,
  type PropsWithChildren,
  useContext,
} from 'react';

import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';

// Named by its place among the belts (D111); a turned or resized belt takes its old one's place, so it keeps its name.
const useValue = ({ id }: { id: string }) => {
  const { t } = useTranslation('arm');
  const { structure } = useHomeContext();
  const number =
    structure.lines.findIndex((one) => {
      return one.id === id;
    }) + 1;

  return {
    id,
    name: t('belt_name', { number }),
    leaving: structure.leaving.lines.has(id),
    length: structure.lines[number - 1].cells.length,
  };
};

const Context = createContext<ReturnType<typeof useValue> | null>(null);

const BeltProvider: React.FunctionComponent<
  PropsWithChildren<{ id: string }>
> = ({ children, id }) => {
  return (
    <Context.Provider value={useValue({ id })}>{children}</Context.Provider>
  );
};

const useBeltContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useBeltContext needs the BeltProvider around it.');
  }

  return context;
};

export { BeltProvider, useBeltContext };
