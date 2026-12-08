import { useHomeContext } from 'arm/client/home/context';

import { useNoticesContext } from './notices-context';

// The stage's own state over the home's: the badges drawn over the floor, which the scene places (D142).
const useValue = () => {
  return {
    ...useHomeContext(),
    ...useNoticesContext(),
  };
};

export { useValue };
