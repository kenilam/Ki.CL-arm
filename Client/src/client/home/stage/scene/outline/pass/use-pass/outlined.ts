import type { useSceneContext } from 'arm/client/home/stage/scene/context';
import { members } from 'arm/client/home/stage/scene/members';

type Scene = ReturnType<typeof useSceneContext>;

// The ids outlined for `id`, read each frame: its whole unit while a drag moves that unit or a move of it flashes, else its members as they stand (D127).
const outlined = ({
  flashed,
  id,
  lines,
  moving,
  structure,
  targets,
}: Pick<Scene, 'flashed' | 'lines' | 'moving' | 'structure' | 'targets'> & {
  id: string;
}) => {
  const [alone, whole] = [false, true].map((moves) => {
    return members({ id, lines, moving: moves, structure, targets });
  });

  return () => {
    const now = moving.current;
    const dragged = now ? now.at.distanceTo(now.from) > 1e-3 : false;
    const inUnit = now
      ? now.unit.cells.some(({ arm }) => {
          return arm === id;
        }) ||
        now.unit.lines.some((line) => {
          return line.id === id;
        })
      : false;

    return flashed?.id === id || (dragged && inUnit) ? whole : alone;
  };
};

export { outlined };
