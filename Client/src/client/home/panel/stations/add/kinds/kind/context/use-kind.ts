import { useId } from 'react';

import { CASES, LENGTHS } from 'arm/edits';
import * as pile from 'arm/pile';

import { type Subject, useHomeContext } from 'arm/client/home/context';
import type { Kind } from 'arm/client/home/kinds';

// The picture shows what a place adds: the arm on its own, a pallet with its one case, or the shortest belt with its pickup arm.
const SUBJECTS: Record<Kind, Subject> = {
  arm: { kind: 'arm' },
  belt: { kind: 'belt', length: LENGTHS[0] },
  pallet: {
    kind: 'pallet',
    cases: pile.build({ id: 'preview', count: CASES }),
  },
};

// `reason` says why a kind can't be added, when there's nowhere for it (D117).
const useKind = ({ kind }: { kind: Kind }) => {
  const { none } = useHomeContext();

  return {
    kind,
    label: useId(),
    reason: none[kind],
    subject: SUBJECTS[kind],
  };
};

export { useKind };
