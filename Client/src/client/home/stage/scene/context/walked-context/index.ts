import { useRef } from 'react';

import { THREE } from 'arm/three';

// How far the selected walker has been drawn moving since the view last followed it, which the view moves by (D188). A ref, since it changes every frame and nothing renders from it.
const useWalkedContext = () => {
  const walkedRef = useRef(new THREE.Vector3());

  return { walkedRef };
};

export { useWalkedContext };
