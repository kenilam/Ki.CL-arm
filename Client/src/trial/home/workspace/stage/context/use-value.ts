import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

import { useArm } from './use-arm';
import { useAttach } from './use-attach';
import { useCases } from './use-cases';
import { useKnowledge } from './use-knowledge';
import { useNotices } from './use-notices';
import { useObstacles } from './use-obstacles';
import { useSelection } from './use-selection';

const useValue = () => {
  const parent = useWorkspaceContext();
  const arm = useArm();
  const cases = useCases(parent);
  const knowledge = useKnowledge(parent);
  const notices = useNotices();
  const obstacles = useObstacles({ ...parent, ...knowledge });
  const selection = useSelection(parent);

  useAttach({ ...parent, ...arm, ...obstacles });

  return {
    ...parent,
    ...arm,
    ...cases,
    ...knowledge,
    ...notices,
    ...obstacles,
    ...selection,
  };
};

export { useValue };
