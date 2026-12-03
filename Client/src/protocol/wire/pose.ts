import { create } from '@bufbuild/protobuf';
import * as Pb from './gen/kicl/arm/v1/arm_pb';

import { point } from './point';

const pose = ({ at, facing }: Pb.Pose) => {
  return {
    at: point(at ?? create(Pb.PointSchema)),
    facing,
  };
};

export { pose };
