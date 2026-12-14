import { parentPort } from 'node:worker_threads';

import type { Inbound } from 'arm/hub';
import { run } from 'arm/hub/worker/run';

import { connect, threads } from '@/connect.js';
import { machine } from '@/machine.js';

const port = parentPort!;
const measure = machine({ threads });

// The machine goes beside the load in each second's report (D190), and only a floor here sends copies (D205).
const receive = run({
  post: (messages) => {
    port.postMessage(
      messages.map((message) => {
        return message.type === 'stats'
          ? { ...message, machine: measure() }
          : message;
      })
    );
  },
  connect,
  copies: true,
});

port.on('message', (message: Inbound) => {
  receive(message);
});
