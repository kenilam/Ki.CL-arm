// Context
import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

/** The cell as it stands: the Manual tab's case settings, and the obstacles where they stand now. */
const useCurrent = () => {
  const { cell, draft } = useWorkspaceContext();

  return () => {
    return { ...draft, obstacles: cell.current?.obstacles.current ?? [] };
  };
};

export { useCurrent };
