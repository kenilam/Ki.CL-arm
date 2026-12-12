const queue = () => {
  const cells: number[] = [];
  const costs: number[] = [];

  const set = (at: number, cell: number, cost: number) => {
    cells[at] = cell;
    costs[at] = cost;
  };

  const push = (cell: number, cost: number) => {
    let at = cells.length;

    while (at > 0 && costs[(at - 1) >> 1] > cost) {
      set(at, cells[(at - 1) >> 1], costs[(at - 1) >> 1]);
      at = (at - 1) >> 1;
    }

    set(at, cell, cost);
  };

  const cost = () => {
    return costs[0];
  };

  const pop = () => {
    const top = cells[0];
    const [cell, cost] = [cells[cells.length - 1], costs[costs.length - 1]];
    let at = 0;

    cells.pop();
    costs.pop();

    while (cells.length) {
      const left = 2 * at + 1;
      const child =
        left + 1 < cells.length && costs[left + 1] < costs[left]
          ? left + 1
          : left;

      if (child >= cells.length || costs[child] >= cost) {
        set(at, cell, cost);

        return top;
      }

      set(at, cells[child], costs[child]);
      at = child;
    }

    return top;
  };

  const size = () => {
    return cells.length;
  };

  return { cost, push, pop, size };
};

export { queue };
