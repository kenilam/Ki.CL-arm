import type { Visual } from 'arm/model/description';

// URDF gives a visual no name, so its link, shape and place name it.
const identify = ({ name, visual }: { name: string; visual: Visual }) => {
  return `${name}:${visual.type}:${visual.origin.xyz.join()}:${visual.origin.rpy.join()}`;
};

export { identify };
