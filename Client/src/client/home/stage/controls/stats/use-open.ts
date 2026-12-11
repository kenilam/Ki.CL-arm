import type { ButtonProps } from 'design/components';

import { useHomeContext } from 'arm/client/home/context';

// Either version of the readout's button opens the panel on the readout in depth (D186).
const useOpen = () => {
  const { setPane, showPanel } = useHomeContext();

  return {
    onClick: (() => {
      setPane('stats');
      showPanel();
    }) satisfies ButtonProps['onClick'],
  };
};

export { useOpen };
