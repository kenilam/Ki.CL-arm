import { Fiber } from 'arm/three';

// While an obstacle is held the view stops turning, and the pointer shows the grip.
const useHold = () => {
  const get = Fiber.useThree((state) => {
    return state.get;
  });

  const hold = (on: boolean) => {
    const { controls } = get() as unknown as {
      controls: { enabled: boolean } | null;
    };

    if (controls) {
      controls.enabled = !on;
    }

    document.body.style.cursor = on ? 'grabbing' : 'grab';
  };

  return { hold };
};

export { useHold };
