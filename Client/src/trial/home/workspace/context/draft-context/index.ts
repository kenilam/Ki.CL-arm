import { useMemo, useState } from 'react';

// Context
import type { useAppliedContext } from 'arm/trial/home/workspace/context';

// Spec
import type { Draft } from 'arm/trial/home/spec';

/** The Manual tab's draft for the next run, which starts from the applied setup. */
const useDraftContext = ({
  applied,
}: Pick<ReturnType<typeof useAppliedContext>, 'applied'>) => {
  const [draft, setDraft] = useState<Draft>({
    pile: applied.pile,
    stacks: applied.stacks,
  });

  return useMemo(() => {
    return { draft, setDraft };
  }, [draft]);
};

export { useDraftContext };
