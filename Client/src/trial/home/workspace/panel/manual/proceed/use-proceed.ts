// Context
import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

// Partials
import { useCurrent } from 'arm/trial/home/workspace/panel/use-current';

/** Builds the cell again as it stands; while the arm is working, asks first. */
const useProceed = () => {
  const { start } = useWorkspaceContext();
  const current = useCurrent();

  return () => {
    start(current());
  };
};

export { useProceed };
