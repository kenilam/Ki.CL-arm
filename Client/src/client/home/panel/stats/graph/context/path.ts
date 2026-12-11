// The graph's line and its wash, in a box `length - 1` wide and 100 high: a run of values is one stretch of line, and a missing value ends it.
const path = ({
  high,
  length,
  values,
}: {
  high: number;
  length: number;
  values: (number | null)[];
}) => {
  const start = length - values.length;
  const runs = values.reduce<{ x: number; y: number }[][]>(
    (all, value, at) => {
      if (value === null) {
        return [...all, []];
      }

      const point = {
        x: start + at,
        y: 100 - (Math.min(value, high) / high) * 100,
      };

      return [...all.slice(0, -1), [...(all.at(-1) ?? []), point]];
    },
    [[]]
  );
  const drawn = runs.filter((run) => {
    return run.length > 1;
  });
  const points = (run: { x: number; y: number }[]) => {
    return run
      .map(({ x, y }) => {
        return `${x},${y}`;
      })
      .join('L');
  };

  return {
    line: drawn
      .map((run) => {
        return `M${points(run)}`;
      })
      .join(''),
    area: drawn
      .map((run) => {
        return `M${run[0].x},100L${points(run)}L${run.at(-1)?.x},100Z`;
      })
      .join(''),
  };
};

export { path };
