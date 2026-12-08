import words from 'arm/locales/en-US/arm.json';
import type { Key } from 'arm/station/events';

type Status = keyof typeof words extends infer Word
  ? Word extends `status_${infer Said extends Key}`
    ? Said
    : never
  : never;

// Whether a line has words for its status, as the English file, which every language follows, has them (D142).
const hasStatus = (key: Key): key is Status => {
  return `status_${key}` in words;
};

export { hasStatus };
