import * as Pb from './gen/kicl/arm/v1/arm_pb';

// Plain objects out, not messages: the hub compares and spreads them.
const point = ({ x, y, z }: Pb.Point) => {
  return { x, y, z };
};

export { point };
