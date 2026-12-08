import type { Line } from 'arm/client/home/context';

// The worst, error over warning, and the newest of one level.
const worst = <Trouble extends Pick<Line, 'at' | 'level'>>(
  troubles: Trouble[]
) => {
  return troubles
    .toSorted((a, b) => {
      return (
        Number(a.level === 'error') - Number(b.level === 'error') || a.at - b.at
      );
    })
    .at(-1);
};

export { worst };
