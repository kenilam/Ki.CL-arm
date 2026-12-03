import { create, toBinary } from '@bufbuild/protobuf';
import * as Pb from './gen/kicl/arm/v1/arm_pb';

import { command } from './command';
import type { ToArm } from './types';

const encodeToArm = (message: ToArm) => {
  return toBinary(
    Pb.ToArmSchema,
    create(Pb.ToArmSchema, {
      body:
        message.type === 'scene'
          ? {
              case: 'scene',
              value: {
                arm: message.arm,
                boxes: message.boxes,
                cases: message.cases ?? [],
                pallets: message.pallets ?? [],
                belts: message.belts ?? [],
              },
            }
          : { case: 'command', value: command(message) },
    })
  );
};

export { encodeToArm };
