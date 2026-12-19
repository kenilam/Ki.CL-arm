import type { Answered } from 'arm/edits';
import type { Outbound } from 'arm/hub';

// The floor as the hub has answered it so far, with what this message says of it.
const answered = ({
  floor,
  message,
}: {
  floor: Answered;
  message: Outbound;
}): Answered => {
  if (message.type === 'board') {
    return { ...floor, targets: message.targets };
  }

  if (message.type === 'obstacles') {
    return { ...floor, obstacles: message.boxes };
  }

  if (message.type === 'layouts') {
    const { lines, stations, structure } = message;

    return { ...floor, lines, stations, structure };
  }

  return floor;
};

export { answered };
