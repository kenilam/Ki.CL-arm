/** Holds on to every record within `window` records of an event, and one in every `every` of the rest, in order (D283). */
const keep = <Record>({ window, every }: { window: number; every: number }) => {
  const recent: { sample: Record; count: number }[] = [];
  const kept: Record[] = [];
  let after = 0;
  let count = 0;

  const thin = (waiting: { sample: Record; count: number }[]) => {
    return waiting
      .filter((one) => {
        return one.count % every === 0;
      })
      .map(({ sample }) => {
        return sample;
      });
  };

  return {
    add: ({ sample, event }: { sample: Record; event: boolean }) => {
      count += 1;

      if (event) {
        kept.push(
          ...recent.splice(0).map((one) => {
            return one.sample;
          }),
          sample
        );
        after = window;

        return;
      }

      if (after > 0) {
        after -= 1;
        kept.push(sample);

        return;
      }

      recent.push({ sample, count });
      kept.push(...thin(recent.splice(0, recent.length - window)));
    },
    kept: () => {
      return [...kept, ...thin(recent)];
    },
  };
};

export { keep };
