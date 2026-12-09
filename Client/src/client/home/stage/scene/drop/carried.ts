import * as kinds from 'arm/client/home/kinds';
import * as shapes from 'arm/client/home/shapes';

// What a drag over the floor carries: an arm, a pallet or a belt from the stations tab, or an obstacle's shape.
const carried = (event: DragEvent) => {
  const types = event.dataTransfer?.types ?? [];

  return {
    kind: kinds.KINDS.find((kind) => {
      return types.includes(kinds.DROP_TYPES[kind]);
    }),
    shaped: types.includes(shapes.DROP_TYPE),
  };
};

export { carried };
