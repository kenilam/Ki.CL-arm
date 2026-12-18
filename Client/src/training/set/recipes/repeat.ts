import type { Recipe } from './types';

const repeat = ({
  made,
  count,
  tries,
  edit,
}: {
  made: Recipe;
  count: number;
  tries: number;
  edit: (current: Recipe) => Recipe | null;
}) => {
  return Array.from({ length: count }).reduce<Recipe>((current) => {
    for (let tried = 0; tried < tries; tried += 1) {
      const next = edit(current);

      if (next) {
        return next;
      }
    }

    return current;
  }, made);
};

export { repeat };
