const PALLET = {
  position: [-1.25, 0, 0.35] as [number, number, number],
  size: [1.2, 0.144, 1] as [number, number, number],
};

const INCOMING: [number, number, number][] = [
  PALLET.position,
  [-0.3, 0, -1.35],
];

const BUFFER = {
  position: [0.1, 0, 1.55] as [number, number, number],
};

const CONVEYOR = {
  /**
   * Where along the belt the arm sets cases down, best first: the usual
   * place, then others either side of it, for when something stands in the
   * arm's way to it.
   */
  drops: [0.2, -0.3, 0.7, -0.8, 1.2],
  end: 2.4,
  height: 0.55,
  speed: 0.35,
  start: -1.6,
  width: 0.7,
  x: 1.35,
};

const DRAG = 4;

export { BUFFER, CONVEYOR, DRAG, INCOMING, PALLET };
