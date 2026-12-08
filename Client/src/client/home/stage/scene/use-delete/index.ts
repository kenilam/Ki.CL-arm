import { useEffect } from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { DELETES } from './deletes';

const KEYS = new Set(['Backspace', 'Delete']);

// Delete or Backspace deletes the selected station, pallet or belt, as it does an obstacle, with the change its card's delete button makes, so the same rules refuse it.
const useDelete = () => {
  const { change, lines, selected, stations, targets } = useHomeContext();

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const typing = (event.target as Element | null)?.closest(
        'input, textarea, select'
      );
      const asked = DELETES.map((one) => {
        return selected ? one({ lines, stations, targets }, selected) : null;
      }).find(Boolean);

      if (!asked || typing || event.defaultPrevented || !KEYS.has(event.key)) {
        return;
      }

      event.preventDefault();
      void change(asked);
    };

    window.addEventListener('keydown', press);

    return () => {
      window.removeEventListener('keydown', press);
    };
  }, [change, lines, selected, stations, targets]);
};

export { useDelete };
