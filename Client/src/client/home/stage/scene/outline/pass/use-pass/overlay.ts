import { THREE } from 'arm/three';

import { SELECTED } from './look';

// Replaces the pass's own overlay, which adds the edge as light and vanishes on the light floor, with one that paints it. The edge's strength, full where the selection is seen and less where it's hidden, is in the edge texture's red.
const overlay = () => {
  return new THREE.ShaderMaterial({
    blending: THREE.NormalBlending,
    depthTest: false,
    depthWrite: false,
    fragmentShader: `
      uniform vec3 colour;
      uniform float edgeStrength;
      uniform float opacity;
      uniform sampler2D edgeTexture1;
      uniform sampler2D maskTexture;
      varying vec2 vUv;

      void main() {
        float outside = texture2D(maskTexture, vUv).r;
        float edge = texture2D(edgeTexture1, vUv).r;
        float alpha = clamp(edgeStrength * outside * edge, 0.0, 1.0) * opacity;

        gl_FragColor = vec4(colour * alpha, alpha);
      }
    `,
    premultipliedAlpha: true,
    transparent: true,
    // The pass sets all but the colour and opacity, whether the shader reads them or not.
    uniforms: {
      colour: { value: SELECTED.colour.clone() },
      opacity: { value: SELECTED.opacity },
      edgeGlow: { value: 0 },
      edgeStrength: { value: 1 },
      edgeTexture1: { value: null },
      edgeTexture2: { value: null },
      maskTexture: { value: null },
      patternTexture: { value: null },
      usePatternTexture: { value: false },
    },
    vertexShader: `
      varying vec2 vUv;

      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
  });
};

export { overlay };
