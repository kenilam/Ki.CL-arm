import { THREE } from 'arm/three';

import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';

type View = { camera: THREE.Camera; scene: THREE.Scene };

const raycaster = new THREE.Raycaster();

const anchor = (object: THREE.Object3D) => {
  let at: THREE.Object3D | null = object;

  while (at) {
    if (at.userData.anchor) {
      return true;
    }

    at = at.parent;
  }

  return false;
};

// The points the obstacle is seen by: its centre, the middle of its top, its top corners, and four points near its sides at half its height.
const sights = (bounds: THREE.Box3) => {
  const centre = bounds.getCenter(new THREE.Vector3());
  const half = bounds.getSize(new THREE.Vector3()).multiplyScalar(0.45);

  return [
    centre,
    centre.clone().setY(bounds.max.y),
    ...[-1, 1].flatMap((x) => {
      return [-1, 1].flatMap((z) => {
        const side = new THREE.Vector3(x * half.x, 0, z * half.z);

        return [
          centre.clone().add(side),
          centre.clone().add(side).setY(bounds.max.y),
        ];
      });
    }),
  ];
};

// How many of the obstacle's sight points something drawn hides from `from`. Its own anchors don't count, and nothing below the camera and the obstacle can cross the line to the floor.
const hidden = ({
  view: { camera, scene },
  from,
  turned,
}: {
  view: View;
  from: THREE.Vector3;
  turned: Box;
}) => {
  const box = place.enclose(turned);
  const bounds = new THREE.Box3(
    new THREE.Vector3(box.min.x, box.min.y, box.min.z),
    new THREE.Vector3(box.max.x, box.max.y, box.max.z)
  );

  raycaster.camera = camera;

  return sights(bounds).filter((point) => {
    raycaster.set(from, point.clone().sub(from).normalize());

    const entry = raycaster.ray.intersectBox(bounds, new THREE.Vector3());
    const reach = entry ? from.distanceTo(entry) : from.distanceTo(point);

    return raycaster.intersectObjects(scene.children, true).some((hit) => {
      return hit.distance < reach - 0.01 && !anchor(hit.object);
    });
  }).length;
};

export { hidden };
