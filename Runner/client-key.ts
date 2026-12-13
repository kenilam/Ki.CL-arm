import { timingSafeEqual } from 'node:crypto';
import type { IncomingMessage } from 'node:http';

export const HEADER = 'x-client-key';

/** Whether the request carries the client key, which only the proxies in front of the runner hold. */
export function matches({
  request,
  key,
}: {
  request: IncomingMessage;
  key: string;
}): boolean {
  const given = Buffer.from(String(request.headers[HEADER] ?? ''));
  const expected = Buffer.from(key);

  return given.length === expected.length && timingSafeEqual(given, expected);
}
