import { useEffect, useRef } from 'react';

import type { useBoardContext } from 'arm/client/home/context/board-context';
import type { useObstaclesContext } from 'arm/client/home/context/obstacles-context';
import type { useSetupContext } from 'arm/client/home/context/setup-context';
import * as drafts from 'arm/client/home/context/setup-context/draft';

// How often the newest draft is written, in milliseconds: often enough to lose little, rarely enough to spare the battery.
const EVERY = 2000;

// Keeps the draft in this browser while it plays: only the newest state, written every few seconds and when the page is hidden.
const useDraftContext = ({
  setup,
  drafting,
  obstacles,
  targets,
}: Pick<ReturnType<typeof useSetupContext>, 'setup' | 'drafting'> &
  Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'> &
  Pick<ReturnType<typeof useBoardContext>, 'targets'>) => {
  const newest = useRef<drafts.Draft | null>(null);
  const unreported = useRef(targets);

  useEffect(() => {
    // Before the hub's first board the pallets look empty, which would store a floor with none.
    if (!drafting || !setup || targets === unreported.current) {
      return;
    }

    newest.current = {
      origin: setup.origin,
      preset: { ...setup.preset, obstacles },
      cases: Object.fromEntries(
        targets.map(({ id, cases }) => {
          return [id, cases];
        })
      ),
    };
  }, [drafting, obstacles, setup, targets]);

  useEffect(() => {
    const flush = () => {
      if (!newest.current) {
        return;
      }

      drafts.write(newest.current);
      newest.current = null;
    };
    const hidden = () => {
      return document.visibilityState === 'hidden' ? flush() : null;
    };
    const timer = setInterval(flush, EVERY);

    document.addEventListener('visibilitychange', hidden);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', hidden);
      flush();
    };
  }, []);
};

export { useDraftContext };
