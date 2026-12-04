import { THREE } from 'arm/three';

import { MATERIAL as SHARED } from 'arm/client/home/stage/scene/materials';

const MATERIAL = {
  ...SHARED,
  body: new THREE.MeshStandardMaterial({
    color: '#dd861d',
    metalness: 0.15,
    roughness: 0.42,
  }),
  hose: new THREE.MeshStandardMaterial({
    color: '#000000',
    roughness: 0.7,
  }),
  plate: new THREE.MeshStandardMaterial({
    color: '#e6e6e6',
    metalness: 0.3,
    roughness: 0.4,
  }),
};

export { MATERIAL };
