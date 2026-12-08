import { useState } from 'react';

import { useHomeContext } from 'arm/client/home/context';

const SEGMENTS = ['stations', 'belts'] as const;

type Segment = (typeof SEGMENTS)[number];

// The segment listing what's just been selected shows itself, so a new or turned belt's card is there to take the focus.
const useSegment = () => {
  const { selected, structure } = useHomeContext();
  const belt = structure.lines.some(({ id }) => {
    return id === selected;
  });
  // Opened by a selection on the floor, it starts on that selection's segment.
  const [segment, setSegment] = useState<Segment>(belt ? 'belts' : 'stations');
  const [seen, setSeen] = useState(selected);

  if (selected !== seen) {
    setSeen(selected);
  }

  if (selected && selected !== seen) {
    setSegment(belt ? 'belts' : 'stations');
  }

  return { segment, setSegment };
};

export { SEGMENTS, type Segment, useSegment };
