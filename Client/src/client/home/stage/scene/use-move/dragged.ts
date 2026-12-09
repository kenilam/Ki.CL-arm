import { DRAG } from 'arm/client/home/stage/scene/constants';

type Point = { clientX: number; clientY: number };

// Whether the pointer has gone far enough from where it pressed to be a drag, not a click.
const dragged = ({ at, press }: { at: Point; press: Point }) => {
  return (
    Math.hypot(at.clientX - press.clientX, at.clientY - press.clientY) > DRAG
  );
};

export { dragged };
