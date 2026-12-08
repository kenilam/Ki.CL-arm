import { THREE } from 'arm/three';

import { PIXELS } from './constants';

// Draws `scene` into the bottom left corner of the floor's own canvas and reads it straight back, before the floor is drawn over it, so the picture never shows and no second WebGL context is made (D114).
const snap = ({
  camera,
  gl,
  scene,
}: {
  camera: THREE.Camera;
  gl: THREE.WebGLRenderer;
  scene: THREE.Scene;
}) => {
  const side = PIXELS / gl.getPixelRatio();
  const kept = {
    target: gl.getRenderTarget(),
    viewport: gl.getViewport(new THREE.Vector4()),
    scissor: gl.getScissor(new THREE.Vector4()),
    scissoring: gl.getScissorTest(),
    colour: gl.getClearColor(new THREE.Color()),
    alpha: gl.getClearAlpha(),
  };
  const pixels = new Uint8Array(PIXELS * PIXELS * 4);
  const context = gl.getContext();

  gl.setRenderTarget(null);
  gl.setViewport(0, 0, side, side);
  gl.setScissor(0, 0, side, side);
  gl.setScissorTest(true);
  gl.setClearColor(0x000000, 0);
  gl.clear();
  gl.render(scene, camera);
  context.readPixels(
    0,
    0,
    PIXELS,
    PIXELS,
    context.RGBA,
    context.UNSIGNED_BYTE,
    pixels
  );
  gl.setClearColor(kept.colour, kept.alpha);
  gl.setScissorTest(kept.scissoring);
  gl.setScissor(kept.scissor);
  gl.setViewport(kept.viewport);
  gl.setRenderTarget(kept.target);

  return pixels;
};

export { snap };
