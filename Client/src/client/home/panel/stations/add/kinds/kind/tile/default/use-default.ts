import { useRef } from 'react';

import type { ButtonProps } from 'design/components';

import { useHomeContext } from 'arm/client/home/context';
import { DROP_TYPES } from 'arm/client/home/kinds';

import { useKindContext } from 'arm/client/home/panel/stations/add/kinds/kind/context';

// Clicked, it's added at the spot nearest the middle of the view; dragged, the floor holds from the start of the drag, and the drop holds it on until the hub has answered (D117, D163).
const useDefault = () => {
  const { addStationPart, centreRef, hold } = useHomeContext();
  const { kind, reason } = useKindContext();
  const release = useRef<(() => void) | null>(null);

  return {
    onClick: ((event) => {
      event.preventDefault();

      if (reason) {
        return;
      }

      void addStationPart({ at: centreRef.current, kind, reveal: false });
    }) satisfies ButtonProps['onClick'],
    onDragEnd: (() => {
      release.current?.();
      release.current = null;
    }) satisfies ButtonProps['onDragEnd'],
    onDragStart: ((event) => {
      event.dataTransfer.setData(DROP_TYPES[kind], kind);
      event.dataTransfer.effectAllowed = 'copy';
      release.current = hold();
    }) satisfies ButtonProps['onDragStart'],
  };
};

export { useDefault };
