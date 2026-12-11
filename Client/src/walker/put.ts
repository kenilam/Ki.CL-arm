import type { Walker } from './types';

const put = ({ walker, at }: { walker: Walker } & Pick<Walker, 'at'>) => {
  walker.at = at;
  walker.path = [];
  walker.avoid = [];
  walker.leaving = false;
  walker.moving = false;
  walker.state = 'walking';
};

export { put };
