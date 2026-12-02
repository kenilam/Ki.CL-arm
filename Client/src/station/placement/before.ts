/** Orders two ranks field by field, treating values within a millionth as equal. */
const before = (a: number[], b: number[]) => {
  for (let index = 0; index < a.length; index++) {
    if (Math.abs(a[index] - b[index]) > 1e-6) {
      return a[index] - b[index];
    }
  }

  return 0;
};

export { before };
