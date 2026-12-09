import type { useSceneContext } from 'arm/client/home/stage/scene/context';

type Scene = ReturnType<typeof useSceneContext>;

// What a mover reads when its part is pressed: the floor the hub last answered, and what each arm holds and each belt carries now.
type Pressed = {
  cells: Scene['cells']['current'];
  floor: Scene['answered'] & { arms: Scene['arms']['current'] };
  id: string;
  riders: Scene['riders']['current'];
};

type At = { at: { x: number; z: number } };

export type { At, Pressed };
