import { useRef } from 'react';

// Written every frame from inside the canvas: the floor point at the centre of the view, where a new obstacle goes (D70).
const useViewContext = () => {
  const centreRef = useRef({ x: 0, z: 0 });

  return { centreRef };
};

export { useViewContext };
