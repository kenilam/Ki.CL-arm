import { create, toBinary } from '@bufbuild/protobuf';
import type { Report } from 'arm/protocol/reports';
import * as Pb from './gen/kicl/arm/v1/arm_pb';

import { CAUSE } from './constants';
import { telemetry } from './telemetry';

const encodeReport = (report: Report) => {
  const type = ((): Pb.Report['type'] => {
    switch (report.type) {
      case 'telemetry':
        return { case: 'telemetry', value: telemetry(report) };
      case 'loaded':
        return {
          case: 'loaded',
          value: create(Pb.Report_LoadedSchema, { revision: report.revision }),
        };
      case 'done':
        return {
          case: 'done',
          value: create(Pb.Report_DoneSchema, { revision: report.revision }),
        };
      case 'rejected':
        return {
          case: 'rejected',
          value: create(Pb.Report_RejectedSchema, {
            revision: report.revision,
            reason: report.reason,
          }),
        };
      case 'progress':
        return {
          case: 'progress',
          value: create(Pb.Report_ProgressSchema, {
            revision: report.revision,
            step: report.step,
          }),
        };
      case 'seen':
        return {
          case: 'seen',
          value: create(Pb.Report_SeenSchema, {
            cases: report.cases,
            others: report.others,
            held: report.held ?? undefined,
          }),
        };
      case 'held':
        return {
          case: 'held',
          value: create(Pb.Report_HeldSchema, {
            cause: CAUSE[report.cause],
            seen: report.seen,
          }),
        };
      case 'resumed':
        return { case: 'resumed', value: create(Pb.Report_ResumedSchema) };
      case 'stopped':
        return { case: 'stopped', value: create(Pb.Report_StoppedSchema) };
      case 'reset':
        return { case: 'reset', value: create(Pb.Report_ResetSchema) };
    }
  })();

  return toBinary(
    Pb.ReportSchema,
    create(Pb.ReportSchema, { arm: report.arm, type })
  );
};

export { encodeReport };
