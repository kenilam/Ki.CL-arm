import { useState } from 'react';

const useAsking = () => {
  const [asking, setAsking] = useState(false);

  return {
    asking,
    ask: () => {
      setAsking(true);
    },
    close: () => {
      setAsking(false);
    },
  };
};

export { useAsking };
