/** A random set of `ids`, from one of them to all of them, in a random order (D246). */
const randomSet = (ids: string[]) => {
  const shuffled = [...ids];

  for (let at = shuffled.length - 1; at > 0; at -= 1) {
    const other = Math.floor(Math.random() * (at + 1));

    [shuffled[at], shuffled[other]] = [shuffled[other], shuffled[at]];
  }

  return shuffled.slice(0, 1 + Math.floor(Math.random() * shuffled.length));
};

export { randomSet };
