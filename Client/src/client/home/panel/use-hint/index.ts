import { useEffect, useRef, useState } from 'react';

import type { PopoverProps, PopoverTrigger } from 'design/components';

import { useHomeContext } from 'arm/client/home/context';

import { watch } from './watch';

// A selected thing's hint says its number can be changed, without the focus a phone would open its keyboard for. It shows once the field sits whole in the panel and has stopped moving, so the panel's own focus as it opens has passed, and goes when the visitor's focus moves anywhere but the field (D145).
const useHint = ({ id }: { id?: string }) => {
  const { panelRef, selected } = useHomeContext();
  const ref = useRef<React.ComponentRef<typeof PopoverTrigger>>(null);
  const [shown, setShown] = useState(false);
  const chosen = Boolean(id) && selected === id;

  useEffect(() => {
    const field = ref.current;
    const panel = panelRef.current;

    if (!chosen || !field || !panel) {
      return;
    }

    const stop = watch({
      field,
      onSettled: () => {
        setShown(true);
      },
      panel,
    });

    return () => {
      stop();
      setShown(false);
    };
  }, [chosen, panelRef]);

  useEffect(() => {
    if (!shown) {
      return;
    }

    const drop = (event: FocusEvent) => {
      if (ref.current?.contains(event.target as Node)) {
        return;
      }

      setShown(false);
    };

    document.addEventListener('focusin', drop);

    return () => {
      document.removeEventListener('focusin', drop);
    };
  }, [shown]);

  return { open: (chosen && shown) satisfies PopoverProps['open'], ref };
};

export { useHint };
