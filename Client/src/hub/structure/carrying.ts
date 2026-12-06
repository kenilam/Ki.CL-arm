import type { Reason } from 'arm/grid/refused';
import { index } from 'arm/grid/hex';
import type { Hub, Line } from 'arm/hub/state';

const carrying = (hub: Hub, lines: Line[]): Reason | null => {
  const path = ({ cells }: Line) => {
    return cells.map(index).join(' ');
  };
  const moved = lines.find((line) => {
    const was = hub.lines.find(({ id }) => {
      return id === line.id;
    });

    return (
      !!was &&
      path(was) !== path(line) &&
      (!!hub.riders.get(line.id)?.length ||
        [...hub.stations.values()].some((one) => {
          return one.bound(line.id);
        }))
    );
  });

  return moved ? 'carrying' : null;
};

export { carrying };
