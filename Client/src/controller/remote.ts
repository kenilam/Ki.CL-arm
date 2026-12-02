// Protocol
import type { Feed, Link, Report } from 'arm/protocol';
import { decodeReport, encodeToArm, type ToArm } from 'arm/protocol/wire';

/** How long after the socket drops before it is dialled again, in milliseconds. */
const RETRY = 1000;

/** `address` as a socket URL: a path such as `/arm/link` is taken on this page's own origin, over wss when the page is https. */
const resolve = (address: string) => {
  const url = new URL(address, self.location.href);

  url.protocol =
    url.protocol === 'https:'
      ? 'wss:'
      : url.protocol === 'http:'
        ? 'ws:'
        : url.protocol;

  return url.href;
};

/**
 * One socket to a bridge with arms behind it, and a `Link` on it for each
 * arm. Every frame is one protobuf message; the arm's id in it tells the
 * links apart. While the socket is down, commands queue and only the last
 * scene per arm is kept, and all of it goes out once it is up again.
 * `reopened` is called on every open after the first: the arms on the far
 * end may have restarted meanwhile, and the hub should greet them again.
 */
const dial = (address: string, reopened: () => void = () => {}) => {
  const url = resolve(address);
  let opened = false;
  const handlers = new Map<string, Set<(report: Report) => void>>();
  const commands: Uint8Array[] = [];
  const scenes = new Map<string, Uint8Array>();
  let socket: WebSocket | null = null;
  let retry: ReturnType<typeof setTimeout> | null = null;
  let closed = false;

  const flush = () => {
    if (socket?.readyState !== WebSocket.OPEN) {
      return;
    }

    // Copied: the socket wants a view on a plain ArrayBuffer, and the encoder's type doesn't promise one.
    commands.splice(0).forEach((bytes) => {
      return socket?.send(new Uint8Array(bytes));
    });
    scenes.forEach((bytes) => {
      return socket?.send(new Uint8Array(bytes));
    });
    scenes.clear();
  };

  const open = () => {
    socket = new WebSocket(url);
    socket.binaryType = 'arraybuffer';
    socket.onopen = () => {
      flush();

      if (opened) {
        reopened();
      }

      opened = true;
    };
    socket.onmessage = ({ data }: MessageEvent<ArrayBuffer>) => {
      try {
        const report = decodeReport(new Uint8Array(data));

        handlers.get(report.arm)?.forEach((handler) => {
          return handler(report);
        });
      } catch (error) {
        console.warn(`Dropped a frame from ${url}`, error);
      }
    };
    socket.onerror = () => {
      return socket?.close();
    };
    socket.onclose = () => {
      socket = null;

      if (!closed) {
        retry = setTimeout(open, RETRY);
      }
    };
  };

  const shut = () => {
    closed = true;
    handlers.clear();

    if (retry) {
      clearTimeout(retry);
    }

    socket?.close();
  };

  const send = (message: ToArm) => {
    const bytes = encodeToArm(message);

    if (message.type === 'scene') {
      scenes.set(message.arm, bytes);
    } else {
      commands.push(bytes);
    }

    flush();
  };

  open();

  return {
    url,
    link: (arm: string): Link & { feed: Feed } => {
      const own = new Set<(report: Report) => void>();

      handlers.set(arm, own);

      return {
        arm,
        where: address,
        send,
        feed: (boxes, cases, pallets, belts) => {
          return send({ type: 'scene', arm, boxes, cases, pallets, belts });
        },
        listen: (handler) => {
          own.add(handler);

          return () => {
            return own.delete(handler);
          };
        },
        // Only this arm's ear comes off the wire: the socket stays up for the next link, so putting the
        // arms back on the bridge costs nothing. The hub closes the wire itself when it is done with it.
        close: () => {
          own.clear();
          handlers.delete(arm);
        },
      };
    },
    close: shut,
  };
};

type Wire = ReturnType<typeof dial>;

export { dial, resolve };
export type { Wire };
