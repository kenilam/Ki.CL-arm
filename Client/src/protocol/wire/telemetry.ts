import { create } from '@bufbuild/protobuf';
import type { Telemetry } from 'arm/protocol/reports';
import * as Pb from './gen/kicl/arm/v1/arm_pb';

import { STATE } from './constants';

const telemetry = (one: Telemetry): Pb.Telemetry => {
  return create(Pb.TelemetrySchema, {
    at: one.at,
    state: STATE[one.state],
    revision: one.revision ?? undefined,
    step: one.step,
    joints: one.joints,
    pad: one.pad,
    holding: one.holding ?? undefined,
    target: one.target ?? undefined,
    sensors: one.sensors,
  });
};

export { telemetry };
