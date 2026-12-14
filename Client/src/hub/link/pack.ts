import { decode, encode, ExtensionCodec } from '@msgpack/msgpack';

/** MessagePack has no Set or Map, so each travels as an extension holding its values or its entries. */
const extensionCodec = new ExtensionCodec();

extensionCodec.register({
  type: 0,
  encode: (value) => {
    return value instanceof Set ? encode([...value], { extensionCodec }) : null;
  },
  decode: (data) => {
    return new Set(decode(data, { extensionCodec }) as unknown[]);
  },
});

extensionCodec.register({
  type: 1,
  encode: (value) => {
    return value instanceof Map ? encode([...value], { extensionCodec }) : null;
  },
  decode: (data) => {
    return new Map(decode(data, { extensionCodec }) as [unknown, unknown][]);
  },
});

/**
 * A console message as the floor's socket carries it (D190): MessagePack of
 * the message as it is, a field left undefined left out, as the page reads
 * it either way.
 */
const pack = (message: unknown) => {
  return encode(message, { extensionCodec, ignoreUndefined: true });
};

/** A message from the floor's socket, as `pack` wrote it. Its shape is the sender's word: the engine's types describe it, nothing checks it. */
const unpack = (bytes: ArrayBufferLike | ArrayBufferView) => {
  return decode(bytes, { extensionCodec });
};

export { pack, unpack };
