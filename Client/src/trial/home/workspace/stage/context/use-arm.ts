import { useMemo, useRef } from 'react';

import {
  HOME,
  forward,
  type Joints,
  type Point,
} from 'arm/trial/home/workspace/context';

type Command = { target: Point; grip: number; facing?: number };

/**
 * The arm. `command` is where the pad should go and whether to hold;
 * `joints` is where the arm actually is, which the twin will read. They
 * change every frame, so they are refs read in the render loop, set only
 * through `setCommand` and `setJoints`: the React Compiler can't tell a
 * ref from context is a ref, so it rejects assigning to one there.
 */
const useArm = () => {
  const command = useRef<Command>({ target: forward(HOME), grip: 0 });
  const joints = useRef<Joints>(HOME);
  const working = useRef<(() => boolean) | null>(null);

  const write = useMemo(() => {
    return {
      setCommand: (next: Command) => {
        command.current = next;
      },
      setJoints: (next: Joints) => {
        joints.current = next;
      },
      busy: (check: (() => boolean) | null) => {
        working.current = check;
      },
    };
  }, []);

  return useMemo(() => {
    return { command, joints, working, ...write };
  }, [write]);
};

export { useArm };
