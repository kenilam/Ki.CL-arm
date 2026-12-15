import { THREE } from 'arm/three';

import { PALLET } from 'arm/trial/home/workspace/context';

import { tokenColor } from 'arm/trial/home/workspace/stage/scene/token-color';

const WOOD = new THREE.MeshStandardMaterial({
  color: tokenColor('orange-300'),
  roughness: 0.85,
});

const [WIDTH, HEIGHT, DEPTH] = PALLET.size;
const BOARD = 0.022;
const BLOCK = HEIGHT - BOARD * 3;

const TOP = Array.from({ length: 7 }, (_, index) => {
  return (index / 6 - 0.5) * (DEPTH - 0.1);
});
const ROWS = [-0.5, 0, 0.5].map((row) => {
  return row * (DEPTH - 0.1);
});
const COLUMNS = [-0.5, 0, 0.5].map((column) => {
  return column * (WIDTH - 0.1);
});

export { BLOCK, BOARD, COLUMNS, DEPTH, HEIGHT, ROWS, TOP, WIDTH, WOOD };
