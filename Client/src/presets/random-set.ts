/** Takes a random set of the ids it's given, from one of them to all of them, in a random order (D246), drawn from `random`: `Math.random`, or a seeded source for the same set every time (D371). */
const randomSet = (random: () => number) => {
  return (ids: string[]) => {
    const shuffled = [...ids];

    for (let at = shuffled.length - 1; at > 0; at -= 1) {
      const other = Math.floor(random() * (at + 1));

      [shuffled[at], shuffled[other]] = [shuffled[other], shuffled[at]];
    }

    return shuffled.slice(0, 1 + Math.floor(random() * shuffled.length));
  };
};

export { randomSet };
