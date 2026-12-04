import './styles.scss';

import { useState } from 'react';

// A brief red flash on a control whose change something on the floor blocked: the change isn't made, and this says why nothing happened. `flash` starts it, `onAnimationEnd` ends it, and `flashing` is set while it runs.
const useFlash = () => {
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

export { useFlash };
