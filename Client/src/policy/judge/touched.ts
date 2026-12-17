import type { Side } from 'arm/physics';

/** What the arm owns in a contact: the pad, its links and the case it carries. */
const OWN = ['pad', 'arm', 'carried'];

/** What the carried case may come down on or leave, near where it was picked up or its spot (D296). */
const PILE = ['pile', 'goal'];

/**
 * Whether the arm, or the case it carries, touches what it shouldn't (D173,
 * D275): the pad may touch the case it carries and the goal's case, and the
 * carried case the cases, pallets and belts it leaves or comes down on while
 * `settling`; cases resting on each other are none of the arm's business.
 */
const touched = ({
  contacts,
  settling,
}: {
  contacts: Side[][];
  settling: boolean;
}) => {
  return contacts.some((pair) => {
    const kinds = pair.map(({ kind }) => {
      return kind;
    });
    const has = (wanted: string[]) => {
      return kinds.some((kind) => {
        return wanted.includes(kind);
      });
    };

    return (
      has(OWN) &&
      !(kinds.includes('pad') && has(['carried', 'goal'])) &&
      !(settling && kinds.includes('carried') && has(PILE))
    );
  });
};

export { touched };
