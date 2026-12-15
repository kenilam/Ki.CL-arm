import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

import { useCurrent } from 'arm/trial/home/workspace/panel/use-current';

const useSave = () => {
  const { save, setTab } = useWorkspaceContext();
  const current = useCurrent();

  return () => {
    save(current());
    setTab('preset');
  };
};

export { useSave };
