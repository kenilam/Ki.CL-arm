import { type Job, note, send, type Station } from 'arm/station/state';

/**
 * Sends the arm back up to the gate: the plan from the gate on goes out
 * again, with a move up to where it waited first, so it comes down again
 * only once the belt is clear.
 */
const retreat = (station: Station, job: Job, gate: number) => {
  const up = job.steps[gate - 1];

  if (up?.do !== 'move') {
    return;
  }

  const shift = gate - 1;

  job.steps = [{ ...up }, ...job.steps.slice(gate)];
  job.owners = [job.owners[shift], ...job.owners.slice(gate)];
  job.acts = job.acts
    .filter(({ step }) => {
      return step >= gate;
    })
    .map((act) => {
      return { ...act, step: act.step - shift };
    });
  job.skip += shift;
  job.opened.clear();
  job.revision = send(station, job.steps);
  note(station, 'back up', 'warning', 'case under the drop');
};

export { retreat };
