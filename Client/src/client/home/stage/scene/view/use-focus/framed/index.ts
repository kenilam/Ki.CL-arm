import { around } from './around';
import { bound } from './bound';
import { type Floor, turnedOf } from './frame';

// What the view turns to and fits for what's selected (D118, D126, D127, D220): the boxes it fits, the box on the floor's axes round them, and the spot to keep in front, if any.
const framed = ({
  moving = false,
  selected,
  ...floor
}: Floor & { moving?: boolean; selected: string }) => {
  const { ids, looking } = around({ ...floor, moving, selected });
  const turned = turnedOf(floor, ids);

  return turned.length
    ? { box: bound({ id: selected, turned }), looking, turned }
    : null;
};

export { framed };
export { outlined } from './outlined';
