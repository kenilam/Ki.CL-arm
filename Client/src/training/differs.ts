/** How far a number the engine writes may be from the committed one (D302): well above what machines differ by, as V8's sine and cosine can in their last bit between versions and chips, and well below every part's tolerance. */
const GAP = 1e-12;

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

/** Where `actual` first differs from `expected`, as a path of keys and indices, numbers within `GAP` counting as the same; null where nothing does. */
const differs = ({
  actual,
  expected,
  at = '',
}: {
  actual: unknown;
  expected: unknown;
  at?: string;
}): string | null => {
  if (typeof actual === 'number' && typeof expected === 'number') {
    return Math.abs(actual - expected) <= GAP ? null : at;
  }

  if (Array.isArray(actual) && Array.isArray(expected)) {
    return actual.length !== expected.length
      ? at
      : (actual
          .map((value, index) => {
            return differs({
              actual: value,
              expected: expected[index],
              at: `${at}[${index}]`,
            });
          })
          .find((found) => {
            return found !== null;
          }) ?? null);
  }

  if (isRecord(actual) && isRecord(expected)) {
    const keys = [
      ...new Set([...Object.keys(actual), ...Object.keys(expected)]),
    ];

    return (
      keys
        .map((key) => {
          return differs({
            actual: actual[key],
            expected: expected[key],
            at: `${at}.${key}`,
          });
        })
        .find((found) => {
          return found !== null;
        }) ?? null
    );
  }

  return Object.is(actual, expected) ? null : at;
};

export { differs };
