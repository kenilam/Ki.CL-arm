import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, afterEach, before, describe, it } from 'node:test';
import { Worker } from 'node:worker_threads';

import { WebSocket as Socket } from 'ws';

import type { Inbound, Outbound } from 'arm/hub';
import * as consoles from 'arm/hub/console';
import { database } from 'arm/shared/slots/fixture.js';
import { LEASE, Slots } from 'arm/shared/slots/model.js';

import { listen } from './link.js';

database();

const KEY = 'key';
const BUILD = 'build';
const HUB = new URL('./dist/threads/hub.js', import.meta.url);

const runner = { server: undefined as Server | undefined, port: 0 };
const stops: (() => void)[] = [];

before(async () => {
  const server = createServer();

  listen({
    server,
    key: KEY,
    build: BUILD,
    every: 200,
    hub: HUB,
    signal: new AbortController().signal,
  });
  await new Promise<void>((done) => {
    server.listen(0, '127.0.0.1', done);
  });
  runner.server = server;
  runner.port = (server.address() as AddressInfo).port;
});

afterEach(() => {
  stops.splice(0).forEach((stop) => {
    stop();
  });
});

after(() => {
  runner.server?.closeAllConnections();
  runner.server?.close();
});

/** A console as the page has one: its hub thread here is the runner's own build of the engine's thread, and its socket carries the client key, as the page's proxy adds it. */
const page = ({
  build = BUILD,
  sent = () => {},
}: {
  build?: string;
  /** What the test does to the socket once the page has sent on it. */
  sent?: (socket: WebSocket) => void;
} = {}) => {
  const heard: Outbound[] = [];
  const sides: string[] = [];
  const hub = consoles.create({
    start: (given) => {
      const thread = new Worker(HUB);

      thread.on('message', given);

      return {
        post: (message) => {
          thread.postMessage(message);
        },
        stop: () => {
          void thread.terminate();
        },
      };
    },
    open: (id) => {
      // `ws` has the browser's socket API and, unlike it, sends the client key the page's proxy adds.
      const socket = new Socket(
        `ws://127.0.0.1:${runner.port}/link/${id}?build=${build}`,
        { headers: { 'x-client-key': KEY } }
      ) as unknown as WebSocket;
      const send = socket.send.bind(socket);

      socket.send = (data) => {
        send(data);
        sent(socket);
      };

      return socket;
    },
  });

  hub.listen((message) => {
    heard.push(message);
  });
  hub.side.subscribe(() => {
    const { on, closed } = hub.side.get();

    sides.push(closed === null ? on : `${on} ${closed}`);
  });
  stops.push(hub.connect());

  return { hub, heard, sides };
};

const until = async (check: () => unknown, what: string) => {
  const end = Date.now() + 15_000;

  while (!(await check())) {
    if (Date.now() > end) {
      throw new Error(`Timed out waiting until ${what}`);
    }

    await new Promise((done) => {
      setTimeout(done, 20);
    });
  }
};

/** The newest report of how the floor works among what came after `from`. */
const reported = (heard: Outbound[], from: number) => {
  return heard.slice(from).findLast((message) => {
    return message.type === 'stats';
  });
};

const FLOOR: Inbound = {
  type: 'floor',
  floor: {
    cells: [{ hex: { q: 0, r: 0 }, arm: 'arm-a' }],
    lines: [],
    pallets: [],
  },
};

describe('a floor moved by the console', () => {
  it('goes to the runner and back make before break, what was sent along the way done wherever the floor is (D198)', async () => {
    await Slots.create({
      _id: 1,
      floor: 'floor-1',
      userGUID: 'visitor',
      claimed: false,
      expiresAt: new Date(Date.now() + LEASE),
    });

    const { hub, heard, sides } = page();

    hub.send(FLOOR);
    await until(() => {
      return heard.some(({ type }) => {
        return type === 'layouts';
      });
    }, 'the floor runs here');

    hub.remote({ id: 'floor-1' });
    hub.send({ type: 'hold', on: true });
    await until(() => {
      return hub.side.get().on === 'remote';
    }, 'the floor runs on the runner');

    assert.deepEqual(sides, ['starting', 'moving', 'remote']);
    assert.equal((await Slots.findById(1).lean())?.claimed, true);

    const moved = heard.length;

    await until(() => {
      return reported(heard, moved);
    }, 'the runner reports');
    assert.equal(
      reported(heard, moved)?.type === 'stats' &&
        reported(heard, moved)?.arms[0].state,
      'held',
      'the hold sent while the runner started went with the save'
    );

    hub.local();
    hub.send({ type: 'play', on: false });
    await until(() => {
      return hub.side.get().on === 'local';
    }, 'the floor is back here');

    assert.deepEqual(sides.slice(3), ['moving', 'local 1000']);
    await until(async () => {
      return !(await Slots.findById(1).lean());
    }, 'the lease is deleted');
    await until(() => {
      return heard.findLast(({ type }) => {
        return type === 'playing';
      });
    }, 'the page is told the floor plays');
    await until(() => {
      const playing = heard.findLast(({ type }) => {
        return type === 'playing';
      });

      return playing?.type === 'playing' && !playing.on;
    }, 'the pause sent during the move back is done here');
  });

  it("stays here, never paused, when the runner won't take the page's build", async () => {
    await Slots.create({
      _id: 1,
      floor: 'floor-2',
      userGUID: 'visitor',
      claimed: false,
      expiresAt: new Date(Date.now() + LEASE),
    });

    const { hub, heard, sides } = page({ build: 'other' });

    hub.send(FLOOR);
    await until(() => {
      return heard.some(({ type }) => {
        return type === 'layouts';
      });
    }, 'the floor runs here');

    hub.remote({ id: 'floor-2' });
    await until(() => {
      return hub.side.get().closed !== null;
    }, 'the runner refuses');

    assert.deepEqual(sides, ['starting', 'local 4002']);
    assert.equal((await Slots.findById(1).lean())?.claimed, false);

    const refused = heard.length;

    hub.send({ type: 'hold', on: true });
    await until(() => {
      const stats = reported(heard, refused);

      return stats?.type === 'stats' && stats.arms[0].state === 'held';
    }, 'the floor here takes what the page sends');
  });

  it('loads the save into a new thread here when the socket closes before the runner runs it (D198)', async () => {
    await Slots.create({
      _id: 1,
      floor: 'floor-3',
      userGUID: 'visitor',
      claimed: false,
      expiresAt: new Date(Date.now() + LEASE),
    });

    const { hub, heard, sides } = page({
      sent: (socket) => {
        socket.close(3000);
      },
    });

    hub.send(FLOOR);
    await until(() => {
      return heard.some(({ type }) => {
        return type === 'layouts';
      });
    }, 'the floor runs here');

    const ran = heard.length;

    hub.remote({ id: 'floor-3' });
    hub.send({ type: 'hold', on: true });
    await until(() => {
      return hub.side.get().closed !== null;
    }, 'the socket closes');

    assert.deepEqual(sides, ['starting', 'moving', 'local 3000']);

    const failed = heard.length;

    await until(() => {
      const stats = reported(heard, failed);

      return stats?.type === 'stats' && stats.arms[0].state === 'held';
    }, 'the saved floor runs here, held as it was saved');
    assert.ok(
      heard.slice(ran).some(({ type }) => {
        return type === 'layouts';
      }),
      'the page is told the floor again'
    );
  });

  it('takes the floor over here from its newest copy when the socket drops while it runs on the runner (D202, D207, D209)', async () => {
    await Slots.create({
      _id: 1,
      floor: 'floor-4',
      userGUID: 'visitor',
      claimed: false,
      expiresAt: new Date(Date.now() + LEASE),
    });

    const opened: WebSocket[] = [];
    const { hub, heard, sides } = page({
      sent: (socket) => {
        opened.push(socket);
      },
    });

    hub.send(FLOOR);
    await until(() => {
      return heard.some(({ type }) => {
        return type === 'layouts';
      });
    }, 'the floor runs here');

    hub.remote({ id: 'floor-4' });
    await until(() => {
      return hub.side.get().on === 'remote';
    }, 'the floor runs on the runner');
    hub.send({ type: 'hold', on: true });

    const moved = heard.length;

    await until(() => {
      const stats = reported(heard, moved);

      return stats?.type === 'stats' && stats.arms[0].state === 'held';
    }, 'the runner holds the floor');

    // A drop, as a lost connection ends it, with no close frame.
    (opened[0] as unknown as Socket).terminate();
    await until(() => {
      return hub.side.get().on === 'local';
    }, 'the floor is taken over here');

    assert.deepEqual(sides, ['starting', 'moving', 'remote', 'local 1006']);

    const dropped = heard.length;

    await until(() => {
      return heard.slice(dropped).some((message) => {
        return message.type === 'note' && message.event.key === 'takeover';
      });
    }, 'the floor says it was taken over');
    await until(() => {
      const stats = reported(heard, dropped);

      return stats?.type === 'stats' && stats.arms[0].state === 'held';
    }, 'the floor here goes on held, as the runner had it');
    assert.ok(
      heard.slice(dropped).some(({ type }) => {
        return type === 'layouts';
      }),
      'the page is told the floor again'
    );
    await until(async () => {
      return !(await Slots.findById(1).lean());
    }, 'the lease is deleted');
  });
});
