import type { Refusal } from 'arm/station/spec';

/** Whether a refusal means a pallet has no place left: none at all, or none the arm can get a case into past what's stacked. */
const full = ({ across, reason }: Refusal) => {
  return reason === 'room' || (reason === 'way' && !across.length);
};

export { full };
