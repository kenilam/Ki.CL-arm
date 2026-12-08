import { useEffect, useRef } from 'react';

import { Fiber, OutlinePass, THREE } from 'arm/three';

import { useSceneContext } from 'arm/client/home/stage/scene/context';

import { gather } from './gather';
import { look } from './look';
import { overlay } from './overlay';
import { outlined } from './outlined';

// How strong the edge round the part hidden behind something is, against the part in view.
const HIDDEN = 0.35;

// The pass draws onto whatever target it's given last; with none, that's the canvas, over the floor already drawn there.
const CANVAS = null as unknown as THREE.WebGLRenderTarget;

const usePass = ({ id }: { id: string }) => {
  const { flashed, lines, moving, selected, structure, targets } =
    useSceneContext();
  const ids = outlined({ flashed, id, lines, moving, structure, targets });
  const { camera, scene } = Fiber.useThree();
  const passRef = useRef<OutlinePass | null>(null);

  useEffect(() => {
    const made = new OutlinePass(new THREE.Vector2(1, 1), scene, camera);

    made.visibleEdgeColor.setScalar(1);
    made.hiddenEdgeColor.setScalar(HIDDEN);
    made.overlayMaterial = overlay();
    passRef.current = made;

    return () => {
      passRef.current = null;
      made.dispose();
    };
  }, [camera, scene]);

  // A positive priority draws the floor here instead of by the canvas, so the outline goes over it; the canvas draws it again once this unmounts.
  Fiber.useFrame(({ camera: view, gl }, delta) => {
    const pass = passRef.current;

    if (!pass) {
      return;
    }

    const size = gl.getDrawingBufferSize(new THREE.Vector2());
    const { chosen, quiet } = gather({ ids: ids(), scene });
    const { colour, opacity } = look({
      flashed,
      id,
      now: performance.now(),
      selected,
    });
    const shadows = gl.shadowMap.autoUpdate;

    if (!size.equals(pass.resolution)) {
      pass.resolution.copy(size);
      pass.setSize(size.x, size.y);
    }

    gl.render(scene, view);
    pass.renderCamera = view;
    pass.selectedObjects = chosen;
    pass.overlayMaterial.uniforms.colour.value.copy(colour);
    pass.overlayMaterial.uniforms.opacity.value = opacity;
    // The shadows were drawn with the floor; the pass's own renders of the scene don't need them again.
    gl.shadowMap.autoUpdate = false;
    quiet.forEach((object) => {
      object.visible = false;
    });
    pass.render(gl, CANVAS, CANVAS, delta, false);
    quiet.forEach((object) => {
      object.visible = true;
    });
    gl.shadowMap.autoUpdate = shadows;
  }, 1);
};

export { usePass };
