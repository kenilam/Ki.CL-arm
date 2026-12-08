import type { Subject } from 'arm/client/home/context/value/pictures-context';

// A pile that hasn't changed is the same object in every line that shows it, so a run is stored with it once (D144).
const shared = () => {
  const piles = new Map<string, Subject>();

  return <Named extends { picture: Subject }>(one?: Named) => {
    if (!one) {
      return one;
    }

    const key = JSON.stringify(one.picture);
    const picture = piles.get(key) ?? one.picture;

    piles.set(key, picture);

    return { ...one, picture };
  };
};

export { shared };
