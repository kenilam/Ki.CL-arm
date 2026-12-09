import type { Outbound } from 'arm/hub';

// A note an arm sent, with the arm, or one of the floor's own, which has none (D160).
const noted = (message: Outbound) => {
  if (message.type === 'note') {
    return { event: message.event };
  }

  if (message.type === 'event' && message.event.type === 'note') {
    return { arm: message.arm, event: message.event };
  }

  return null;
};

export { noted };
