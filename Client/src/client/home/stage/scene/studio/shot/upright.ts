// WebGL reads rows from the bottom up, and an edge pixel's colour comes back already scaled by how much of it is covered; an image wants rows from the top and the colour on its own.
const upright = ({ pixels, size }: { pixels: Uint8Array; size: number }) => {
  const image = new Uint8ClampedArray(pixels.length);
  const row = size * 4;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < row; x += 4) {
      const from = (size - 1 - y) * row + x;
      const to = y * row + x;
      const alpha = pixels[from + 3];
      const scale = alpha ? 255 / alpha : 0;

      image[to] = pixels[from] * scale;
      image[to + 1] = pixels[from + 1] * scale;
      image[to + 2] = pixels[from + 2] * scale;
      image[to + 3] = alpha;
    }
  }

  return image;
};

export { upright };
