import type { Given } from 'arm/policy/judge';

/** Going to rest with the pad at `pad` and at `before` a tick ago, 3 s in and bettered a second ago. */
const resting = ({
  pad,
  before = pad,
}: {
  pad: Given['reading']['pad'];
  before?: Given['reading']['pad'];
}): Given => {
  return {
    reading: { pad, holding: null, goal: null, contacts: [], sensors: [] },
    goal: { stage: 'rest', case: null, spot: null, known: [] },
    open: false,
    event: null,
    judged: {
      seconds: 3,
      best: 0,
      since: 2,
      picked: null,
      last: { pad: before, goal: null },
    },
  };
};

export { resting };
