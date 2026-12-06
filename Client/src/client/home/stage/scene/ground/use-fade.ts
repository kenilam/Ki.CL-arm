import { useCallback, useEffect, useMemo } from 'react';

import { MARGIN } from 'arm/hub/room';
import { THREE } from 'arm/three';

import type { useHomeContext } from 'arm/client/home/context';

type Props = Pick<ReturnType<typeof useHomeContext>, 'bounds'>;
type OnBeforeCompile = THREE.Material['onBeforeCompile'];

const useFade = ({ bounds }: Props) => {
  const edges = useMemo(() => {
    return { value: new THREE.Vector4() };
  }, []);

  useEffect(() => {
    edges.value.set(bounds.min.x, bounds.min.z, bounds.max.x, bounds.max.z);
  }, [bounds, edges]);

  const onBeforeCompile = useCallback<OnBeforeCompile>(
    (shader) => {
      shader.uniforms.edges = edges;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 at;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nat = (modelMatrix * vec4(position, 1.0)).xz;'
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform vec4 edges;\nvarying vec2 at;'
        )
        .replace(
          '#include <alphamap_fragment>',
          `#include <alphamap_fragment>
vec2 inside = min(at - edges.xy, edges.zw - at);
diffuseColor.a *= smoothstep(0.0, ${MARGIN.toFixed(1)}, inside.x) * smoothstep(0.0, ${MARGIN.toFixed(1)}, inside.y);`
        );
    },
    [edges]
  );

  return { onBeforeCompile };
};

export { useFade };
