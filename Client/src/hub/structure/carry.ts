import { childIndex } from 'arm/grid/child';
import { type Hex, index } from 'arm/grid/hex';
import type { Target } from 'arm/hub/board';

// A unit's pallets at their new cells and ids, as the page and the hub both find them (D121, D125). Each keeps its cases, so the slot its pile came from goes with it, unless that's the slot it lands on (D155).
const carry = <Carried extends Pick<Target, 'at' | 'id' | 'seed' | 'to'>>({
  hexes,
  own,
}: {
  hexes: Map<string, Hex>;
  own: Carried[];
}) => {
  const moved = (hex: Hex) => {
    return hexes.get(index(hex));
  };

  return own.map((target) => {
    const at = { parent: moved(target.at.parent)!, slot: target.at.slot };
    const id = childIndex(at);
    const seed = target.seed ?? target.id;

    return {
      ...target,
      id,
      at,
      to: moved(target.to) ?? target.to,
      seed: seed === id ? undefined : seed,
    };
  });
};

export { carry };
