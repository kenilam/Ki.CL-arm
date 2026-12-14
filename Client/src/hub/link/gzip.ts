import { LARGEST } from './largest';

const bytes = (stream: ReadableStream<Uint8Array>) => {
  return new Response(stream).bytes();
};

/** A save, gzipped before it crosses the network (D201). */
const gzip = (raw: Uint8Array<ArrayBuffer>) => {
  return bytes(
    new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))
  );
};

/** A save as `gzip` wrote it, refused once it inflates past `LARGEST`, since the socket's own limit sees only the compressed bytes (D201). */
const gunzip = (zipped: Uint8Array<ArrayBuffer>) => {
  const counted = { size: 0 };
  const limit = new TransformStream<Uint8Array, Uint8Array>({
    transform: (chunk, controller) => {
      counted.size += chunk.byteLength;

      if (counted.size > LARGEST) {
        controller.error(new Error(`A save inflates past ${LARGEST} bytes`));

        return;
      }

      controller.enqueue(chunk);
    },
  });

  return bytes(
    new Blob([zipped])
      .stream()
      .pipeThrough(new DecompressionStream('gzip'))
      .pipeThrough(limit)
  );
};

export { gunzip, gzip };
