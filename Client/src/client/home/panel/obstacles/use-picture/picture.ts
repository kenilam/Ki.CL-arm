import { THREE } from 'arm/three';

import type { Size } from 'arm/client/home/shapes';
import type { Shape } from 'arm/protocol';

import { fitted, PIXELS } from './fitted';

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

  const [w, h, d] = size;
  const geometry =
    shape === 'cone'
      ? new THREE.ConeGeometry(w / 2, h, 32)
      : new THREE.BoxGeometry(w, h, d);
  const material = new THREE.MeshStandardMaterial({
    color: '#808080',
    roughness: 0.6,
  });
  const light = new THREE.DirectionalLight('#ffffff', 1.4);
  const scene = new THREE.Scene();

  light.position.set(2, 4, 3);
  scene.add(
    new THREE.AmbientLight('#ffffff', 0.6),
    light,
    new THREE.Mesh(geometry, material)
  );
  renderer.render(scene, fitted(size));

  const url = renderer.domElement.toDataURL();

  geometry.dispose();
  material.dispose();
  pictures.set(key, url);

  return url;
};

export { picture };
