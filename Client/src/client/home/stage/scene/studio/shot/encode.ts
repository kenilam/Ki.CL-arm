import { PIXELS } from './constants';
import { upright } from './upright';

let canvas: HTMLCanvasElement | null = null;

// The pixels read back from the floor's canvas as a PNG the panel can show.
const encode = ({ pixels }: { pixels: Uint8Array }) => {
  canvas ??= Object.assign(document.createElement('canvas'), {
    width: PIXELS,
    height: PIXELS,
  });

  canvas
    .getContext('2d')
    ?.putImageData(
      new ImageData(upright({ pixels, size: PIXELS }), PIXELS, PIXELS),
      0,
      0
    );

  return canvas.toDataURL('image/png');
};

export { encode };
