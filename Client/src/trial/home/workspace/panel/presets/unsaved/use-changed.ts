import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

const useChanged = () => {
  const { applied, draft, edited } = useWorkspaceContext();

  return (
    edited ||
    draft.stacks !== applied.stacks ||
    draft.pile.layers !== applied.pile.layers ||
    draft.pile.seed !== applied.pile.seed
  );
};

export { useChanged };
