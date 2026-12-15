import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

const useCurrent = () => {
  const { cell, draft } = useWorkspaceContext();

  return () => {
    return { ...draft, obstacles: cell.current?.obstacles.current ?? [] };
  };
};

export { useCurrent };
