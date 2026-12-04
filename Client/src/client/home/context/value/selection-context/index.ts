import { useState } from 'react';

// The page's alone and kept in memory (D70).
const useSelectionContext = () => {
  const [chosen, choose] = useState<string | null>(null);

  return { chosen, choose };
};

export { useSelectionContext };
