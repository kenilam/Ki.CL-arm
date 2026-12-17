/** A part's cases as its file holds them, on one line, so the file keeps every contact as read and stays small (D297). */
const text = (cases: unknown[]) => {
  return `${JSON.stringify(cases)}\n`;
};

export { text };
