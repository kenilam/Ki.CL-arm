const size = (vector: number[]) => {
  return Math.hypot(...vector);
};

const eliminate = (rows: number[][]) => {
  const count = rows.length;

  for (let column = 0; column < count; column++) {
    const pivot = rows.slice(column).reduce((best, row, index) => {
      return Math.abs(row[column]) > Math.abs(rows[best][column])
        ? column + index
        : best;
    }, column);

    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];

    for (let row = column + 1; row < count; row++) {
      const factor = rows[row][column] / rows[column][column];

      for (let k = column; k <= count; k++) {
        rows[row][k] -= factor * rows[column][k];
      }
    }
  }

  return rows;
};

const solve = ({
  matrix,
  vector,
}: {
  matrix: number[][];
  vector: number[];
}) => {
  const rows = eliminate(
    matrix.map((row, index) => {
      return [...row, vector[index]];
    })
  );
  const count = rows.length;
  const result = Array.from({ length: count }, () => {
    return 0;
  });

  for (let row = count - 1; row >= 0; row--) {
    const known = rows[row].slice(row + 1, count).reduce((sum, value, k) => {
      return sum + value * result[row + 1 + k];
    }, 0);

    result[row] = (rows[row][count] - known) / rows[row][row];
  }

  return result;
};

export { size, solve };
