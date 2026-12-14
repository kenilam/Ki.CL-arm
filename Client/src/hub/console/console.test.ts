import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as link from 'arm/hub/link';
import type { Inbound, Outbound } from 'arm/hub/worker';

import { ASKED, create, type Platform } from '.';

const platform = () => {
  const threads: {
    posted: Inbound[];
    stopped: boolean;
    heard: (batch: Outbound[]) => void;
  }[] = [];
  const sockets: {
    sent: Inbound[];
    closed: number | null;
    tell: (batch: Outbound[]) => void;
  }[] = [];

  const start: Platform['start'] = (heard) => {
    const thread = { posted: [] as Inbound[], stopped: false, heard };

    threads.push(thread);

    return {
      post: (message) => {
        thread.posted.push(message);
      },
      stop: () => {
        thread.stopped = true;
      },
    };
  };

  const open: Platform['open'] = () => {
    const socket = {
      binaryType: 'blob',
      onclose: null,
      onmessage: null as ((event: { data: ArrayBuffer }) => void) | null,
      sent: [] as Inbound[],
      closed: null as number | null,
      send: (data: Uint8Array) => {
        socket.sent.push(link.unpack(data) as Inbound);
      },
      close: (code: number) => {
        socket.closed = code;
      },
      tell: (batch: Outbound[]) => {
        socket.onmessage?.({ data: link.pack(batch).slice().buffer });
      },
    };

    sockets.push(socket);

    return socket as unknown as WebSocket;
  };

  return { threads, sockets, start, open };
};

test('unmounting while the floor runs on the runner closes its socket as asked, and the next connect runs the floor here (D214)', () => {
  const fake = platform();
  const hub = create(fake);
  const disconnect = hub.connect();

  hub.remote({ id: 'floor' });

  const [socket] = fake.sockets;

  socket.tell([{ type: 'ready' }]);
  fake.threads[0].heard([{ type: 'saved', floor: new Uint8Array([1]) }]);
  socket.tell([{ type: 'built' }]);
  assert.equal(hub.side.get().on, 'remote');

  disconnect();
  assert.deepEqual(hub.side.get(), { on: 'local', closed: ASKED });
  assert.equal(socket.closed, ASKED);

  hub.connect();
  hub.send({ type: 'hold', on: true });
  assert.deepEqual(fake.threads[1].posted, [{ type: 'hold', on: true }]);
  assert.deepEqual(
    socket.sent.map(({ type }) => {
      return type;
    }),
    ['load']
  );
});
