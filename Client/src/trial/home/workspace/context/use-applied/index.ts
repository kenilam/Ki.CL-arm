import { useCallback, useState } from 'react';

import type { Solid } from 'arm/trial/home/workspace/context/solid';

import { PRESETS } from 'arm/trial/home/presets';
import { last } from './last';

import type { Setup } from 'arm/trial/home/spec';

const [FIRST] = PRESETS;

const useApplied = () => {
  const [previous] = useState(last.read);
  const [applied, setApplied] = useState<Setup>(previous?.setup ?? FIRST);
  const [active, setActive] = useState<string | null>(
    previous ? previous.active : FIRST.id
  );
  const [edited, setEdited] = useState(previous?.edited ?? false);

  const apply = useCallback((setup: Setup, id: string | null) => {
    setActive(id);
    setEdited(false);
    setApplied(setup);
    last.write({ setup, active: id, edited: false });
  }, []);

  // The obstacles as the operator left them, kept so the page opens on them again.
  const edit = useCallback(
    (obstacles: Solid[]) => {
      setEdited(true);
      last.write({ setup: { ...applied, obstacles }, active, edited: true });
    },
    [active, applied]
  );

  // A removed preset can't stay the active one.
  const forget = useCallback((id: string) => {
    setActive((current) => {
      return current === id ? null : current;
    });
  }, []);

  return { active, applied, apply, edit, edited, forget };
};

export { useApplied };
