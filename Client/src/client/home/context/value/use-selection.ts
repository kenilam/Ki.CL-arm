import { useState } from 'react';

const useSelection = () => {
  const [chosen, choose] = useState<string | null>(null);
  const [landing, land] = useState<string | null>(null);
  const [from, setFrom] = useState<string | null>(null);

  return { chosen, choose, from, land, landing, setFrom };
};

export { useSelection };
