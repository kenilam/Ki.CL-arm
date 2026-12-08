import { useRef } from 'react';

// Each arm's badge, drawn over the canvas and placed every frame by its cell in the scene (D142), so a ref.
const useNoticesContext = () => {
  const notices = useRef(new Map<string, HTMLElement>());

  return { notices };
};

export { useNoticesContext };
