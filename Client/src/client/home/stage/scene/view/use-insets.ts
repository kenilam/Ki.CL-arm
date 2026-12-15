import { useRef } from 'react';

import { useResponsive } from 'design/hooks';

import { Fiber } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

// How often the panel's place is read, in seconds: reading it forces the page to lay out, which every frame would be too much.
const READ = 0.1;

// How much of the canvas's width the setup panel covers while it's open beside the floor, negative when it sits on the left, as it does in a right-to-left language. On a small screen it opens over the whole floor instead, so it leaves the room as it is.
const useInsets = () => {
  const { cornerRef, isPanelOpen, panelRef, versionsRef } = useHomeContext();
  const { isNarrow } = useResponsive();
  const insetsRef = useRef({ below: 0, border: 0, cover: 0 });
  const sinceRef = useRef(READ);

  Fiber.useFrame(({ gl }, delta) => {
    sinceRef.current += delta;

    if (sinceRef.current < READ) {
      return;
    }

    const frame = gl.domElement.getBoundingClientRect();
    const panel = panelRef.current;

    sinceRef.current = 0;
    insetsRef.current.border = Math.max(
      0,
      ...[cornerRef.current, versionsRef.current].map((element) => {
        return element ? element.getBoundingClientRect().bottom - frame.top : 0;
      })
    );

    if (!panel || !isPanelOpen() || isNarrow) {
      insetsRef.current.cover = 0;

      return;
    }

    const box = panel.getBoundingClientRect();
    const covered = Math.max(
      0,
      Math.min(frame.right, box.right) - Math.max(frame.left, box.left)
    );

    insetsRef.current.cover =
      box.left + box.right < frame.left + frame.right ? -covered : covered;
  });

  return insetsRef;
};

export { useInsets };
