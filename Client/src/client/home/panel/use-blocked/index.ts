import { useState } from 'react';

import './styles.scss';

// A blocked change isn't made, so the control flashes to say why nothing happened.
const useBlocked = () => {
  const [flashing, setFlashing] = useState(false);

  return {
    flashing,
    flash: () => {
      setFlashing(true);
    },
    onAnimationEnd: () => {
      setFlashing(false);
    },
  };
};

export { useBlocked };
