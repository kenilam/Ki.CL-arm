import { THREE } from 'arm/three';

// The ground the pointer's ray is cast against.
const PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

export { PLANE };
