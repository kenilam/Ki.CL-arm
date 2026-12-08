import { THREE } from 'arm/three';

// What's outlined, by the ids its drawings carry, and what mustn't hide it: the floor and its markings cast no shadow, unlike the things that stand on it.
const gather = ({ ids, scene }: { ids: string[]; scene: THREE.Object3D }) => {
  const chosen: THREE.Object3D[] = [];
  const quiet: THREE.Object3D[] = [];
  const visit = (object: THREE.Object3D) => {
    if (ids.includes(object.userData.selection)) {
      chosen.push(object);

      return;
    }

    if (object instanceof THREE.Mesh && object.visible && !object.castShadow) {
      quiet.push(object);
    }

    object.children.forEach(visit);
  };

  scene.children.forEach(visit);

  return { chosen, quiet };
};

export { gather };
