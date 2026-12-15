import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';

import { WebSocket } from 'ws';

import type { Inbound, Outbound } from 'arm/hub';
import { CLOSED, gunzip, pack, unpack } from 'arm/hub/link';
import type { Saved } from 'arm/hub/worker';
import { database } from 'arm/shared/slots/fixture.js';
import { LEASE, Slots } from 'arm/shared/slots/model.js';

import { listen } from './link.js';

database();

const KEY = 'key';
const BUILD = 'build';
const EVERY = 200;

const runner = { server: undefined as Server | undefined, port: 0 };

const serve = async ({ signal }: { signal: AbortSignal }) => {
  const server = createServer();

  listen({
    server,
    key: KEY,
    build: BUILD,
    every: EVERY,
    hub: new URL('./dist/threads/hub.js', import.meta.url),
    signal,
  });
  await new Promise<void>((done) => {
    server.listen(0, '127.0.0.1', done);
  });

  return { server, port: (server.address() as AddressInfo).port };
};

before(async () => {
  Object.assign(runner, await serve({ signal: new AbortController().signal }));
});

after(() => {
  runner.server?.closeAllConnections();
  runner.server?.close();
});

const leased = ({
  floor = 'floor-1',
  claimed = false,
  expiresAt = new Date(Date.now() + LEASE),
} = {}) => {
  return Slots.create({
    _id: 1,
    floor,
    userGUID: 'visitor',
    claimed,
    expiresAt,
  });
};

const open = ({
  id = 'floor-1',
  build = BUILD,
  key = KEY,
  autoPong = true,
  port = runner.port,
} = {}) => {
  const socket = new WebSocket(
    `ws://127.0.0.1:${port}/link/${id}?build=${build}`,
    { headers: { 'x-client-key': key }, autoPong }
  );
  const received: Outbound[] = [];
  // Bounded, so a socket the runner should have closed fails the test rather than hanging it.
  const closed = new Promise<number>((done, fail) => {
    const timer = setTimeout(() => {
      fail(new Error('Timed out waiting for the socket to close'));
    }, 15_000);

    socket.on('close', (code) => {
      clearTimeout(timer);
      done(code);
    });
  });

  socket.on('message', (data: Buffer) => {
    received.push(...(unpack(data) as Outbound[]));
  });

  return { socket, received, closed };
};

const send = (socket: WebSocket, message: Inbound) => {
  socket.send(pack(message));
};

const until = async (check: () => unknown, what: string, within = 10_000) => {
  const end = Date.now() + within;

  while (!(await check())) {
    if (Date.now() > end) {
      throw new Error(`Timed out waiting until ${what}`);
    }

    await new Promise((done) => {
      setTimeout(done, 20);
    });
  }
};

const ONE_ARM: Inbound = {
  type: 'floor',
  floor: {
    cells: [{ hex: { q: 0, r: 0 }, arm: 'arm-a' }],
    lines: [],
    pallets: [],
  },
};

describe('a floor socket', () => {
  it('is refused without the client key before the upgrade', async () => {
    await leased();

    const socket = new WebSocket(
      `ws://127.0.0.1:${runner.port}/link/floor-1?build=${BUILD}`,
      { headers: { 'x-client-key': 'wrong' } }
    );
    const status = await new Promise<number | undefined>((done) => {
      socket.on('unexpected-response', (_, response) => {
        done(response.statusCode);
      });
      socket.on('error', () => {});
    });

    assert.equal(status, 401, 'a plain 401');
    assert.equal(
      (await Slots.findById(1).lean())?.claimed,
      false,
      'the lease stays unclaimed'
    );
  });

  it("closes with 4002 when the page's build isn't the runner's, leaving the lease unclaimed", async () => {
    await leased();

    const { closed } = open({ build: 'older' });

    assert.equal(await closed, CLOSED.build, 'closed as another build');
    assert.equal(
      (await Slots.findById(1).lean())?.claimed,
      false,
      'the lease stays unclaimed'
    );
  });

  it('closes with 4001 for an unknown, a lapsed or a claimed lease', async () => {
    assert.equal(
      await open({ id: 'unknown' }).closed,
      CLOSED.refused,
      'unknown'
    );

    await leased({ expiresAt: new Date(Date.now() - 1000) });
    assert.equal(await open().closed, CLOSED.refused, 'lapsed');

    await Slots.deleteMany({});
    await leased({ claimed: true });
    assert.equal(await open().closed, CLOSED.refused, 'claimed');
  });

  it('gives the lease to one of two sockets racing for it', async () => {
    await leased();

    const sockets = [open(), open()];
    const codes: number[] = [];

    sockets.forEach(({ closed }) => {
      void closed.then((code) => {
        codes.push(code);
      });
    });
    await until(() => {
      return codes.length;
    }, 'one is closed');

    const other = sockets.find(({ socket }) => {
      return socket.readyState === WebSocket.OPEN;
    });

    assert.deepEqual(codes, [CLOSED.refused], 'one is refused');
    assert.ok(other, 'the other runs');

    other.socket.close();
    await other.closed;
    await until(async () => {
      return !(await Slots.exists({ floor: 'floor-1' }));
    }, 'the lease is deleted');
  });

  it('runs a floor through the socket, renews the lease and reports the machine beside the load, and deletes the lease once the page closes it', async () => {
    const { expiresAt } = await leased();
    const { socket, received, closed } = open();

    // Sent at once, before the lease is claimed: it waits for the hub.
    await new Promise((done) => {
      socket.on('open', done);
    });
    send(socket, ONE_ARM);

    await until(() => {
      return received.some(({ type }) => {
        return type === 'layouts';
      });
    }, 'the floor is laid out');
    assert.deepEqual(
      received.slice(0, 2).map(({ type }) => {
        return type;
      }),
      ['ready', 'built'],
      'ready once the lease is claimed (D198), then built'
    );

    await until(() => {
      return received.some((message) => {
        return message.type === 'stats' && message.machine;
      });
    }, 'a report comes with the machine');

    const stats = received.find((message) => {
      return message.type === 'stats' && message.machine;
    });
    const machine = stats?.type === 'stats' ? stats.machine : undefined;

    assert.ok(machine && machine.cores > 0, 'the cores are counted');
    assert.ok(machine && machine.cpu >= 0, 'the CPU is read');
    assert.ok(machine && machine.memory > 0, 'the memory is read');
    assert.ok(machine && machine.limit >= machine.memory, 'with its limit');
    assert.deepEqual(
      machine?.arms.map(({ arm }) => {
        return arm;
      }),
      ['arm-a'],
      "each arm's thread"
    );

    const held = await Slots.findById(1).lean();

    assert.equal(held?.claimed, true, 'the lease is claimed');
    assert.ok(
      held && held.expiresAt.getTime() > expiresAt.getTime(),
      'and renewed'
    );

    socket.close();
    assert.equal(await closed, 1005, 'closed by the page');
    await until(async () => {
      return !(await Slots.exists({ floor: 'floor-1' }));
    }, 'the lease is deleted');
  });

  it('sends the page a copy of the floor once a second, its worlds left out, with how many messages its hub has heard (D202, D204, D205)', async () => {
    await leased();

    const { socket, received, closed } = open();

    await new Promise((done) => {
      socket.on('open', done);
    });
    send(socket, ONE_ARM);
    send(socket, { type: 'hold', on: true });
    await until(() => {
      return received.some(({ type }) => {
        return type === 'copy';
      });
    }, 'a copy comes');

    const copy = received.find((message) => {
      return message.type === 'copy';
    });
    const saved =
      copy?.type === 'copy'
        ? (unpack(await gunzip(copy.floor)) as Saved)
        : undefined;
    const stations = [...(saved?.hub.stations.values() ?? [])];

    assert.equal(copy?.type === 'copy' && copy.heard, 2, 'both messages');
    assert.equal(stations.length, 1, 'the arm');
    assert.deepEqual(
      stations.map(({ thread }) => {
        return [thread.station.scratch, thread.station.trial, thread.arm.world];
      }),
      [[null, null, null]],
      'without its worlds'
    );
    assert.equal(saved?.hub.held, true, 'as it stands');

    socket.close();
    await closed;
  });

  it('ends the floor with 4003 when its lease is lost', async () => {
    await leased();

    const { socket, closed } = open();

    await new Promise((done) => {
      socket.on('open', done);
    });
    await until(async () => {
      return (await Slots.findById(1).lean())?.claimed;
    }, 'the lease is claimed');
    await Slots.deleteMany({});

    assert.equal(await closed, CLOSED.lost, 'closed as lost');
  });

  it('ends the floor and deletes the lease when the page stops answering pings', async () => {
    await leased();

    const { closed } = open({ autoPong: false });

    assert.equal(await closed, 1006, 'dropped without a close');
    await until(async () => {
      return !(await Slots.exists({ floor: 'floor-1' }));
    }, 'the lease is deleted');
  });

  it('closes with 1007 on a message it cannot read', async () => {
    await leased();

    const { socket, closed } = open();

    await new Promise((done) => {
      socket.on('open', done);
    });
    socket.send(new Uint8Array([0xc1]));

    assert.equal(await closed, 1007, 'closed as unreadable');
    await until(async () => {
      return !(await Slots.exists({ floor: 'floor-1' }));
    }, 'the lease is deleted');
  });
});

describe('a runner that stops (D240)', () => {
  const stopping = new AbortController();
  const stopped = { server: undefined as Server | undefined, port: 0 };

  before(async () => {
    Object.assign(stopped, await serve({ signal: stopping.signal }));
  });

  after(() => {
    stopped.server?.closeAllConnections();
    stopped.server?.close();
  });

  it('deletes each floor’s lease, then closes its socket with 1001, a claim under way included', async () => {
    await leased();
    await Slots.create({
      _id: 2,
      floor: 'floor-2',
      userGUID: 'another visitor',
      claimed: false,
      expiresAt: new Date(Date.now() + LEASE),
    });

    const running = open({ port: stopped.port });

    await until(() => {
      return running.received.some(({ type }) => {
        return type === 'ready';
      });
    }, 'the floor runs');

    const claiming = open({ id: 'floor-2', port: stopped.port });

    await new Promise((done) => {
      claiming.socket.on('open', done);
    });

    const held = [running, claiming].map(({ socket }, index) => {
      return new Promise<boolean>((done) => {
        socket.on('close', () => {
          void Slots.exists({ _id: index + 1 }).then((lease) => {
            done(Boolean(lease));
          });
        });
      });
    });

    stopping.abort();

    assert.deepEqual(
      await Promise.all([running.closed, claiming.closed]),
      [CLOSED.goingAway, CLOSED.goingAway],
      'both closed as going away'
    );
    assert.deepEqual(
      await Promise.all(held),
      [false, false],
      'no lease left as the page hears the close'
    );
  });
});
