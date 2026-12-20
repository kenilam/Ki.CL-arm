const hold = (numbers: number[]) => {
  return numbers.map((number) => {
    return Math.min(Math.max(number, -1), 1);
  });
};

export { hold };
