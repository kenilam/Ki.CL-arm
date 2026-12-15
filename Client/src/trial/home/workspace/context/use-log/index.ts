import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { log as kept } from './store';

import type { Entry, Step } from 'arm/trial/home/spec';

const LIMIT = 1000;

const useLog = () => {
  const [log, setLog] = useState<Entry[]>(kept.read);
  const counted = useRef(
    Math.max(
      0,
      ...log.map(({ id }) => {
        return id;
      })
    )
  );
  // The run a step belongs to, read as it's logged rather than when `note` was made.
  const current = useRef(
    log.length
      ? Math.max(
          ...log.map(({ run }) => {
            return run;
          })
        ) + 1
      : 0
  );

  useEffect(() => {
    return kept.write(log);
  }, [log]);

  const note = useCallback(
    (step: Step, level?: Entry['level'], start?: boolean) => {
      counted.current += 1;

      const entry = {
        at: Date.now(),
        id: counted.current,
        level,
        note: step,
        run: current.current,
        start,
      };

      setLog((current) => {
        return [entry, ...current].slice(0, LIMIT);
      });
    },
    []
  );

  const begin = useCallback(
    (step: Step) => {
      current.current += 1;
      note(step, 'info', true);
    },
    [note]
  );

  const clearLog = useCallback(() => {
    setLog([]);
  }, []);

  return useMemo(() => {
    return { begin, clearLog, log, note };
  }, [begin, clearLog, log, note]);
};

export { useLog };
