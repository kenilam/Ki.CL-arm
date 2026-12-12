import { THREE } from 'arm/three';
import { BODY } from 'arm/walker';

// A person from simple solids, in metres, as tall as a walker's body and no wider (D188). Each limb hangs from its hip or shoulder, a pair of them either side.
const HIP = 0.8;
const SHOULDER = 1.38;
const LIMBS = {
  legs: { radius: 0.085, length: HIP, apart: 0.09, at: HIP },
  arms: { radius: 0.05, length: 0.58, apart: 0.195, at: SHOULDER },
};
const TORSO = { size: [0.3, 0.64, 0.2] as const, at: 1.11 };
const HEAD = { radius: 0.13, at: BODY.height - 0.13 };

/** The figure in `material`, standing on the floor and facing along z, with its legs and arms, left then right, for the floor to swing as it walks. */
const figure = (material: THREE.Material) => {
  const solid = (geometry: THREE.BufferGeometry, y: number) => {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.y = y;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    return mesh;
  };
  const pair = ({ radius, length, apart, at }: (typeof LIMBS)['legs']) => {
    return [-1, 1].map((side) => {
      const pivot = new THREE.Group();

      pivot.position.set(side * apart, at, 0);
      pivot.add(
        solid(
          new THREE.CapsuleGeometry(radius, length - radius * 2),
          -length / 2
        )
      );

      return pivot;
    });
  };
  const limbs = { legs: pair(LIMBS.legs), arms: pair(LIMBS.arms) };
  const group = new THREE.Group();

  group.add(
    ...limbs.legs,
    ...limbs.arms,
    solid(new THREE.BoxGeometry(...TORSO.size), TORSO.at),
    solid(new THREE.SphereGeometry(HEAD.radius, 24, 16), HEAD.at)
  );

  return { group, limbs };
};

export { figure };
