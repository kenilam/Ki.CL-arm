import * as link from 'arm/hub/link';
import type { Inbound } from 'arm/hub/worker';

import type { Kept } from './types';

/** `message` on the floor's socket, counted and kept to send again after a drop until a copy says the runner heard it (D202). */
const send = (kept: Kept, message: Inbound) => {
  kept.socket?.send(link.pack(message));
  kept.sent += 1;
  kept.resend.push(message);
};

export { send };
