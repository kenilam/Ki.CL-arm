import { useFollow } from 'arm/client/home/stage/scene/use-follow';

import { useLineContext } from './context';

// A belt and its riders follow its unit while it's moved (D121, D125).
const useCarried = () => {
  const { line } = useLineContext();

  return useFollow({
    follows: ({ unit }) => {
      return unit.lines.some(({ id }) => {
        return id === line.id;
      });
    },
  });
};

export { useCarried };
