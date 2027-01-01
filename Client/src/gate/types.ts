/** What one floor did (D265, D372): the cases queued, those that reached a pallet at the end of their way, the seconds its arms spent on their jobs, the protective stops, the cases not done and refused, waiting or held by an alarm as it ended, and the seconds it played. */
type Counts = {
  queued: number;
  done: number;
  working: number;
  stops: number;
  givenUp: number;
  seconds: number;
};

export type { Counts };
