import { useCallback, useEffect, useState } from 'react';

import type { consoles } from 'arm/hub';

// Whether the floor plays, as the hub last said. A new floor plays, and only the visitor pauses it and plays it again, with the play button (D174); every edit lands on the floor as it is, playing or paused.
const usePlayContext = (hub: consoles.Console) => {
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'playing') {
        return;
      }

      setPlaying(message.on);
    });
  }, [hub]);

  return {
    playing,
    pause: useCallback(() => {
      hub.send({ type: 'play', on: false });
    }, [hub]),
    play: useCallback(() => {
      hub.send({ type: 'play', on: true });
    }, [hub]),
  };
};

export { usePlayContext };
