import { parentPort } from 'node:worker_threads';

import { run, type Message } from 'arm/station/run';

import { weights } from '@/weights.js';

const port = parentPort!;

// The listener is set at once, so nothing sent before MuJoCo loads is dropped.
const receive = run({
  load: weights,
  post: (reply) => {
    port.postMessage(reply);
  },
});

port.on('message', (message: Message) => {
  receive(message);
});
