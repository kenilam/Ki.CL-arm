import type { Applied, Change } from 'arm/edits';
import type { Inbound, Outbound } from 'arm/hub';

// A change waiting its turn, and what to call once it's settled: refused, by the page or the hub, or taken by the hub as the message it was sent as.
type Queued = { change: Change; settle: (outcome: Applied) => void };

type Out = (Queued & { edit: number; message: Inbound }) | null;

// Whether a message from the hub answers the edit that's out, which settles its change and lets the next one go.
const heard = ({
  message,
  out,
}: {
  message: Outbound;
  out: { current: Out };
}) => {
  if (
    (message.type !== 'layouts' && message.type !== 'refused') ||
    message.edit !== out.current?.edit
  ) {
    return false;
  }

  const { message: sent, settle } = out.current;

  out.current = null;
  settle(
    message.type === 'refused' ? { reason: message.reason } : { message: sent }
  );

  return true;
};

export { heard };
export type { Out, Queued };
