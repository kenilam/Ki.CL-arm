import { Fiber } from 'arm/three';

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
