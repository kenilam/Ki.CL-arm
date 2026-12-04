import { useState } from 'react';

const useSelectionContext = () => {
  const [chosen, choose] = useState<string | null>(null);

  return { chosen, choose };
};

export { useSelectionContext };
