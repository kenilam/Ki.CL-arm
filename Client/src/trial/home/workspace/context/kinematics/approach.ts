const approach = (from: number, to: number, limit: number) => {
  return from + Math.min(limit, Math.max(-limit, to - from));
};

export { approach };
