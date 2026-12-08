type Reason =
  | 'arm_elsewhere'
  | 'arm_twice'
  | 'belt_twice'
  | 'blocked'
  | 'carrying'
  | 'cell_shared'
  | 'cell_taken'
  | 'crossing'
  | 'end_arm'
  | 'end_fixed'
  | 'finishing'
  | 'gone'
  | 'no_buffer'
  | 'out_of_reach'
  | 'shared_belt'
  | 'slot_taken'
  | 'too_short'
  | 'working';

class Refused extends Error {
  readonly reason: Reason;

  constructor(reason: Reason) {
    super(reason);
    this.reason = reason;
  }
}

export { Refused };
export type { Reason };
