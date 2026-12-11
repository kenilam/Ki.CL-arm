import { path } from './path';

// A graph's spec, with its line and wash drawn and its reference's height (D186). `length` is how many points it holds, so a short history sits at the end; the values are cut off at `high`.
const useGraph = (spec: {
  kind: 'fps' | 'sim' | 'mem';
  label: string;
  values: (number | null)[];
  length: number;
  high: number;
  reference: { at: number; label: string };
}) => {
  return {
    ...spec,
    drawn: path(spec),
    at: 100 - (Math.min(spec.reference.at, spec.high) / spec.high) * 100,
  };
};

export { useGraph };
