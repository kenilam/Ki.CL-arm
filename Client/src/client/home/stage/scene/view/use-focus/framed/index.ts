import { around } from './around';
import { bound } from './bound';
import { type Floor, turnedOf } from './frame';

const OBSTACLE_ZOOM = 0.3;

// What the view turns to and fits for what's selected (D118, D126, D127), and the spot to keep in front, if any.
const framed = ({
  moving = false,
  selected,
  ...floor
}: Floor & { moving?: boolean; selected: string }) => {
  const { ids, looking } = around({ ...floor, moving, selected });
  const turned = turnedOf(floor, ids);

  const zoom = floor.obstacles.some(({ id }) => {
    return id === selected;
  })
    ? OBSTACLE_ZOOM
    : 1;

  return turned.length
    ? { ...bound({ id: selected, turned }), looking, zoom }
    : null;
};

export { framed };
export { outlined } from './outlined';
