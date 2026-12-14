import { useHomeContext } from 'arm/client/home/context';

import { useNotices } from './use-notices';
import { useStays } from './use-stays';

// The stage's own state over the home's: the badges drawn over the floor, which the scene places (D142), and why a drag left something where it stands (D164).
const useValue = () => {
  return {
    ...useHomeContext(),
    ...useNotices(),
    ...useStays(),
  };
};

export { useValue };
