/**
 * Why the runner closed a floor's socket, read by the page from the close
 * event (D196): the lease was lapsed, unknown or claimed by another socket;
 * the page's build isn't the runner's (D195); the runner lost the lease while
 * the floor ran; the runner is stopping, its lease already deleted (D240).
 * A normal end is 1000, and a drop reaches the page as 1006.
 */
const CLOSED = {
  refused: 4001,
  build: 4002,
  lost: 4003,
  goingAway: 1001,
} as const;

export { CLOSED };
