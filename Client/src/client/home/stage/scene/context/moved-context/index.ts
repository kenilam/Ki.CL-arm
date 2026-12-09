import { useState } from 'react';

// What the last move on the floor took, by its id once it's taken, so the view keeps it in sight without turning to it (D167). A new object each move, so a part moved twice is seen twice.
const useMovedContext = () => {
  const [moved, setMoved] = useState<{ id: string } | null>(null);

  return { moved, setMoved };
};

export { useMovedContext };
