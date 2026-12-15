import { useMemo, useState } from 'react';

import type { Draft } from 'arm/trial/home/spec';

import type { useApplied } from './use-applied';

const useDraft = ({
  applied,
}: Pick<ReturnType<typeof useApplied>, 'applied'>) => {
  const [draft, setDraft] = useState<Draft>({
    pile: applied.pile,
    stacks: applied.stacks,
  });

  return useMemo(() => {
    return { draft, setDraft };
  }, [draft]);
};

export { useDraft };
