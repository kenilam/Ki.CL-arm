import { THREE } from 'arm/three';

// Shared by every part, so the arm's dozens of meshes compile a handful of shaders rather than one each.
const MATERIAL = {
  body: new THREE.MeshStandardMaterial({
    color: '#dd861d',
    metalness: 0.15,
    roughness: 0.42,
  }),
  cardboard: '#e39b43',
  hose: new THREE.MeshStandardMaterial({
    color: '#000000',
    roughness: 0.7,
  }),
  housing: new THREE.MeshStandardMaterial({
    color: '#000000',
    metalness: 0.2,
    roughness: 0.5,
  }),
  metal: new THREE.MeshStandardMaterial({
    color: '#bcbcbc',
    metalness: 0.25,
    roughness: 0.45,
  }),
  plate: new THREE.MeshStandardMaterial({
    color: '#e6e6e6',
    metalness: 0.3,
    roughness: 0.4,
  }),
  tape: new THREE.MeshStandardMaterial({
    color: '#b86703',
    roughness: 0.5,
  }),
  wood: new THREE.MeshStandardMaterial({
    color: '#e39b43',
    roughness: 0.85,
  }),
};

const HIGHLIGHT = {
  none: new THREE.Color('#000000'),
  queued: new THREE.Color('#4ac290'),
  stuck: new THREE.Color('#ce6565'),
};

export { HIGHLIGHT, MATERIAL };
