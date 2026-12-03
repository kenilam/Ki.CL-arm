import { create } from '@bufbuild/protobuf';
import type { Box } from 'arm/protocol/geometry';
import * as Pb from './gen/kicl/arm/v1/arm_pb';

import { point } from './point';

const box = ({ id, min, max }: Pb.Box): Box => {
  return {
    id,
    min: point(min ?? create(Pb.PointSchema)),
    max: point(max ?? create(Pb.PointSchema)),
  };
};

export { box };
