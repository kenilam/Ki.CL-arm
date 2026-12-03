import { fromBinary } from '@bufbuild/protobuf';
import * as Pb from './gen/kicl/arm/v1/arm_pb';

import { box } from './box';
import { readCommand } from './read-command';
import type { ToArm } from './types';

const decodeToArm = (bytes: Uint8Array): ToArm => {
  const { body } = fromBinary(Pb.ToArmSchema, bytes);

  switch (body.case) {
    case 'command':
      return readCommand(body.value);
    case 'scene':
      return {
        type: 'scene',
        arm: body.value.arm,
        boxes: body.value.boxes.map(box),
        ...(body.value.cases.length && { cases: body.value.cases.map(box) }),
        ...(body.value.pallets.length && {
          pallets: body.value.pallets.map(box),
        }),
        ...(body.value.belts.length && { belts: body.value.belts.map(box) }),
      };
    default:
      throw new Error('A message to an arm carries nothing');
  }
};

export { decodeToArm };
