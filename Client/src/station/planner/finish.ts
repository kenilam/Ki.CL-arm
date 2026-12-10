/** Runs `steps` through every pause to the end, and gives what it returns. */
const finish = <T>(steps: Generator<void, T>) => {
  for (;;) {
    const next = steps.next();

    if (next.done) {
      return next.value;
    }
  }
};

export { finish };
