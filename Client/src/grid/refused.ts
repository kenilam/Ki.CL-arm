type Reason =
  | 'arm_elsewhere'
  | 'arm_twice'
  | 'belt_twice'
  | 'carrying'
  | 'cell_shared'
  | 'cell_taken'
  | 'crossing'
  | 'end_arm'
  | 'end_fixed'
  | 'finishing'
  | 'no_buffer'
  | 'out_of_reach'
  | 'slot_taken'
  | 'too_short';

class Refused extends Error {
  readonly reason: Reason;

  constructor(reason: Reason) {
    super(reason);
    this.reason = reason;
  }
}

export { Refused };
export type { Reason };
