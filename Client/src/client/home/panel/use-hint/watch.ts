const watch = ({
  field,
  onSettled,
  panel,
}: {
  field: HTMLElement;
  onSettled: () => void;
  panel: HTMLElement;
}) => {
  let frame = 0;
  let last = '';
  const settle = () => {
    const { x, y } = field.getBoundingClientRect();
    const at = `${x},${y}`;

    if (at === last) {
      observer.disconnect();
      onSettled();

      return;
    }

    last = at;
    frame = requestAnimationFrame(settle);
  };
  const observer = new IntersectionObserver(
    ([entry]) => {
      cancelAnimationFrame(frame);

      if (entry.intersectionRatio < 1) {
        return;
      }

      last = '';
      frame = requestAnimationFrame(settle);
    },
    { root: panel, threshold: 1 }
  );

  observer.observe(field);

  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
};

export { watch };
