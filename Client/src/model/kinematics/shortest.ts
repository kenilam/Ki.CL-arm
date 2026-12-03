/** Shortest signed turn from one heading to another, in `[-π, π]`. */
const shortest = (from: number, to: number) => {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
};

export { shortest };
