import { WAITS } from 'arm/walker/constants';
import type { Walker } from 'arm/walker/types';

const walled = (walker: Walker) => {
  walker.state = 'walled';
  walker.left = WAITS.walled;
  walker.goal = null;
  walker.path = [];
  walker.avoid = [];
  walker.moving = false;
};

export { walled };
