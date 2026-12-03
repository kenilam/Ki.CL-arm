/** The name for a wire enum's value, or a throw for one the schema doesn't give a name. */
const named = <Name extends string, Value extends number>(
  table: Record<Name, Value>,
  value: Value,
  what: string
) => {
  const found = (Object.keys(table) as Name[]).find((name) => {
    return table[name] === value;
  });

  if (found === undefined) {
    throw new Error(`Unknown ${what} on the wire: ${value}`);
  }

  return found;
};

export { named };
