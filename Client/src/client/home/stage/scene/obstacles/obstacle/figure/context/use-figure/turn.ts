import type { THREE } from 'arm/three';

// The `share` of the way to `heading`, round the shorter side.
const turn = ({
  group,
  heading,
  share,
}: {
  group: THREE.Group;
  heading: number;
  share: number;
}) => {
  const gap = heading - group.rotation.y;

  group.rotation.y += Math.atan2(Math.sin(gap), Math.cos(gap)) * share;
};

export { turn };
