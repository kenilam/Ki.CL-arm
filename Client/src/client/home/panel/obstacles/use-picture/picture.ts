import { THREE } from 'arm/three';

import { figure, type Size } from 'arm/client/home/shapes';
import type { Shape } from 'arm/protocol';
import { BODY } from 'arm/walker';

import { fitted, PIXELS } from './fitted';

type Solid = (size: Size, material: THREE.Material) => THREE.Object3D;

const box: Solid = ([w, h, d], material) => {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
};

// Each shape as the floor draws it, round the middle of the picture.
const SOLIDS: Record<Shape, Solid> = {
  block: box,
  post: box,
  cone: ([w, h], material) => {
    return new THREE.Mesh(new THREE.ConeGeometry(w / 2, h, 32), material);
  },
  wall: box,
  walker: ([, h], material) => {
    const { group } = figure(material);

    group.scale.setScalar(h / BODY.height);
    group.position.y = -h / 2;

    return group;
  },
};

const pictures = new Map<string, string>();
let renderer: THREE.WebGLRenderer | null = null;

// A shape at a size as a picture, turned to show three faces. Every preview is drawn by one renderer, so the panel holds one WebGL context however many obstacles there are; the browser drops the oldest past its limit, which would be the floor's.
const picture = ({ shape, size }: { shape: Shape; size: Size }) => {
  const key = `${shape} ${size.join(' ')}`;
  const drawn = pictures.get(key);

  if (drawn) {
    return drawn;
  }

  renderer ??= new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(PIXELS, PIXELS, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const material = new THREE.MeshStandardMaterial({
    color: '#808080',
    roughness: 0.6,
  });
  const solid = SOLIDS[shape](size, material);
  const light = new THREE.DirectionalLight('#ffffff', 1.4);
  const scene = new THREE.Scene();

  light.position.set(2, 4, 3);
  scene.add(new THREE.AmbientLight('#ffffff', 0.6), light, solid);
  renderer.render(scene, fitted(size));

  const url = renderer.domElement.toDataURL();

  solid.traverse((one) => {
    if (one instanceof THREE.Mesh) {
      one.geometry.dispose();
    }
  });
  material.dispose();
  pictures.set(key, url);

  return url;
};

export { picture };
