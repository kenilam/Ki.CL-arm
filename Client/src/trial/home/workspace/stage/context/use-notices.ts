import { useCallback, useMemo, useRef, useState } from 'react';

const NOTICE = 4000;

const useNotices = () => {
  const [stopped, setStopped] = useState(false);

  const alarm = useCallback(() => {
    setStopped(true);
  }, []);

  const calm = useCallback(() => {
    setStopped(false);
  }, []);

  const [skipped, setSkipped] = useState<string | null>(null);
  const clear = useRef<ReturnType<typeof setTimeout>>(undefined);

  const skip = useCallback((id: string) => {
    setSkipped(id);
    clearTimeout(clear.current);
    clear.current = setTimeout(() => {
      return setSkipped(null);
    }, NOTICE);
  }, []);

  return useMemo(() => {
    return { alarm, calm, skip, skipped, stopped };
  }, [alarm, calm, skip, skipped, stopped]);
};

export { useNotices };
