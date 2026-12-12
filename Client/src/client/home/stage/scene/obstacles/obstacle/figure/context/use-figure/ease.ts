import { THREE } from 'arm/three';

// Moves `group` `share` of the way to `to` along the floor. How far it went.
const ease = ({
  group,
  share,
  to,
}: {
  group: THREE.Group;
  share: number;
  to: THREE.Vector3;
}) => {
  const step = new THREE.Vector3(
    to.x - group.position.x,
    0,
    to.z - group.position.z
  ).multiplyScalar(share);

  group.position.add(step);

  return step;
};

export { ease };
