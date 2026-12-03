import type { Report } from 'arm/protocol';

import type { Arm } from './types';

const say = (arm: Arm, report: Report) => {
  return arm.reports.push(report);
};

export { say };
