import { create, fromBinary } from '@bufbuild/protobuf';
import type { Report } from 'arm/protocol/reports';
import * as Pb from './gen/kicl/arm/v1/arm_pb';

import { box } from './box';
import { CAUSE, STATE } from './constants';
import { joints } from './joints';
import { named } from './named';
import { pose } from './pose';

const decodeReport = (bytes: Uint8Array): Report => {
  const { arm, type } = fromBinary(Pb.ReportSchema, bytes);

  switch (type.case) {
    case 'telemetry': {
      const { value } = type;
      const { at, state, revision, step, pad, holding } = value;

      return {
        type: 'telemetry',
        arm,
        at,
        state: named(STATE, state, 'state'),
        revision: revision ?? null,
        step,
        joints: joints(value.joints ?? create(Pb.JointsSchema)),
        pad: pose(pad ?? create(Pb.PoseSchema)),
        holding: holding ?? null,
        target: value.target ? joints(value.target) : null,
        sensors: [...value.sensors],
      };
    }
    case 'loaded':
    case 'done':
      return { type: type.case, arm, revision: type.value.revision };
    case 'rejected':
      return {
        type: 'rejected',
        arm,
        revision: type.value.revision,
        reason: type.value.reason,
      };
    case 'progress':
      return {
        type: 'progress',
        arm,
        revision: type.value.revision,
        step: type.value.step,
      };
    case 'seen':
      return {
        type: 'seen',
        arm,
        cases: type.value.cases.map(box),
        others: type.value.others.map(box),
        held: type.value.held ?? null,
      };
    case 'held':
      return {
        type: 'held',
        arm,
        cause: named(CAUSE, type.value.cause, 'cause'),
        seen: type.value.seen,
      };
    case 'resumed':
    case 'stopped':
    case 'reset':
      return { type: type.case, arm };
    default:
      throw new Error('A report on the wire says nothing');
  }
};

export { decodeReport };
