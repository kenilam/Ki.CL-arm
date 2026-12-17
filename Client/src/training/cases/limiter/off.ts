/** How near any of `values` stands to either of its bounds. */
const off = (values: number[], bounds: number[][]) => {
  return Math.min(
    ...values.map((value, index) => {
      return Math.min(
        ...bounds[index].map((bound) => {
          return Math.abs(value - bound);
        })
      );
    })
  );
};

export { off };
