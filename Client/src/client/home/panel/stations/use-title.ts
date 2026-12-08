import { useRef } from 'react';

import type { ButtonProps } from 'design/components';

import { useHomeContext } from 'arm/client/home/context';

import { useLanded } from './use-landed';

// Focusing a pallet's or a belt's name selects it, so the floor outlines it and turns to it; a pallet's, from the station whose card it's in. Safari doesn't focus a pressed button, so a press focuses it.
const useTitle = ({ from, id }: { from?: string; id: string }) => {
  const { select } = useHomeContext();
  const ref = useRef<HTMLButtonElement>(null);

  useLanded({
    focus: () => {
      ref.current?.focus();
    },
    id,
  });

  const onClick: ButtonProps['onClick'] = (event) => {
    event.currentTarget.focus();
  };
  const onFocus: ButtonProps['onFocus'] = () => {
    select(id, { from });
  };

  return { onClick, onFocus, ref };
};

export { useTitle };
