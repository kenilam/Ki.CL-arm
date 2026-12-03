const clamp = (value: number, limit: number) => {
  return Math.min(limit, Math.max(-limit, value));
};

export { clamp };
