import { useDropped } from './use-dropped';

// What dropping a shape on the floor does; it draws nothing.
const Drop: React.FunctionComponent = () => {
  useDropped();

  return null;
};

export { Drop };
