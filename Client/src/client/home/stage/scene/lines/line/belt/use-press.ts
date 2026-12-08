import { centre } from 'arm/grid/hex';

import { useHomeContext } from 'arm/client/home/context';

import { useMove } from 'arm/client/home/stage/scene/use-move';
import { useLineContext } from 'arm/client/home/stage/scene/lines/line/context';

// A belt is dragged by its first cell, its whole unit with it (D121, D125).
const usePress = () => {
  const { structure } = useHomeContext();
  const { line } = useLineContext();
  const [start] =
    structure.lines.find(({ id }) => {
      return id === line.id;
    })?.cells ?? [];

  return useMove({
    from: start ? centre(start) : line.origin,
    id: line.id,
    kind: 'belt',
  });
};

export { usePress };
