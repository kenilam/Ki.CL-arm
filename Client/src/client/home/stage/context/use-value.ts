import { useHomeContext } from 'arm/client/home/context';

import { useNoticesContext } from './notices-context';
import { useStaysContext } from './stays-context';

// The stage's own state over the home's: the badges drawn over the floor, which the scene places (D142), and why a drag left something where it stands (D164).
const useValue = () => {
  return {
    ...useHomeContext(),
    ...useNoticesContext(),
    ...useStaysContext(),
  };
};

export { useValue };
