// How far one press of an arrow key changes a size, in metres.
const STEP = 0.1;

const ARROWS: Record<string, number> = { ArrowUp: 1, ArrowDown: -1 };

/** The size an arrow `key` asks for from `from`: one step up or down, back onto the step's grid, so a size clamped to a limit steps on from a round number; null for any other key. */
const stepped = ({ key, from }: { key: string; from: number }) => {
  if (!Object.hasOwn(ARROWS, key)) {
    return null;
  }

  const at = from / STEP;
  const grid =
    ARROWS[key] > 0 ? Math.floor(at + 1e-6) + 1 : Math.ceil(at - 1e-6) - 1;

  return Number((grid * STEP).toFixed(2));
};

export { stepped };
