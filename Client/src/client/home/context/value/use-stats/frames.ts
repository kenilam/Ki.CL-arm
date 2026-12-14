import { EVERY, HISTORY } from './constants';

/** The page's frames, each one's time since the last kept in a ring as it's drawn, and read once a second (D186). A gap longer than a report is the tab hidden, not a frame, so it isn't kept. */
const frames = () => {
  const times = new Float64Array(HISTORY.lows);
  let next = 0;
  let kept = 0;
  let last: number | null = null;
  let count = 0;
  let since = performance.now();

  const percentile = (sorted: Float64Array, share: number) => {
    return sorted[
      Math.min(sorted.length - 1, Math.floor(sorted.length * share))
    ];
  };

  return {
    drawn: (now: number) => {
      const gap = last === null ? null : now - last;

      last = now;

      if (gap === null || gap > EVERY) {
        return;
      }

      times[next] = gap;
      next = (next + 1) % HISTORY.lows;
      kept = Math.min(kept + 1, HISTORY.lows);
      count += 1;
    },
    read: (now: number) => {
      const elapsed = now - since;
      const ordered = Array.from({ length: kept }, (_, at) => {
        return times[(next - kept + at + HISTORY.lows) % HISTORY.lows];
      });
      const sorted = Float64Array.from(ordered).sort();
      const rate = elapsed ? (count * 1000) / elapsed : 0;
      const read = {
        frames: ordered.slice(-HISTORY.frames),
        rate,
        frame: count ? elapsed / count : 0,
        lows: {
          one: kept ? 1000 / percentile(sorted, 0.99) : 0,
          tenth: kept ? 1000 / percentile(sorted, 0.999) : 0,
        },
      };

      count = 0;
      since = now;

      return read;
    },
  };
};

export { frames };
