import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

import { useCurrent } from 'arm/trial/home/workspace/panel/use-current';

const useProceed = () => {
  const { start } = useWorkspaceContext();
  const current = useCurrent();

  return () => {
    start(current());
  };
};

export { useProceed };
