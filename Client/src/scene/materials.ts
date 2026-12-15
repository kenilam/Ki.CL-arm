import { THREE } from 'arm/three';

// Made once and shared, so the arm's and the belt's many meshes compile a handful of shaders rather than one each.
const MATERIAL = {
  housing: new THREE.MeshStandardMaterial({
    color: '#000000',
    metalness: 0.2,
    roughness: 0.5,
  }),
  stripe: new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.6,
  }),
  metal: new THREE.MeshStandardMaterial({
    color: '#bcbcbc',
    metalness: 0.25,
    roughness: 0.45,
  }),
};

export { MATERIAL };
