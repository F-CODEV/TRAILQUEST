#!/usr/bin/env node
/**
 * Draws the app icon and the splash images: the diamond that marks a trail, in the
 * colors of the tokens. Run it again when the logo or the palette changes.
 *   node scripts/brand-assets.mjs
 */
import { Buffer } from 'node:buffer';
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

import { palettes } from '../src/theme/colors.ts';

const OUTPUT = new URL('../assets/images/', import.meta.url);

const rgb = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

/**
 * A centered diamond with smooth edges.
 * `radius` is half of its diagonal, as a fraction of the image. Without a
 * `background` the image is transparent; with one it has no alpha channel, as the
 * App Store asks of icons.
 */
function diamond({ size, radius, color, background }) {
  const fill = rgb(color);
  const back = background === undefined ? undefined : rgb(background);
  const channels = back === undefined ? 4 : 3;
  // Every row starts with its filter type: 0, none.
  const stride = size * channels + 1;
  const pixels = Buffer.alloc(stride * size);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const fromCenter = Math.abs(x + 0.5 - size / 2) + Math.abs(y + 0.5 - size / 2);
      const distance = (radius * size - fromCenter) / Math.SQRT2;
      const coverage = Math.min(1, Math.max(0, distance + 0.5));
      const pixel =
        back === undefined
          ? [...fill, Math.round(coverage * 255)]
          : fill.map((value, i) => Math.round(back[i] + (value - back[i]) * coverage));
      pixels.set(pixel, y * stride + 1 + x * channels);
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, back === undefined ? 6 : 2, 0, 0, 0], 8);

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(pixels, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const images = {
  'icon.png': {
    size: 1024,
    radius: 0.32,
    color: palettes.dark.accent,
    background: palettes.light.ink,
  },
  // Android masks adaptive icons: the diamond stays inside the safe circle.
  'android-icon-foreground.png': {
    size: 1024,
    radius: 0.24,
    color: palettes.dark.accent,
  },
  // Android tints it: only the shape counts.
  'android-icon-monochrome.png': {
    size: 1024,
    radius: 0.24,
    color: palettes.light.ground,
  },
  'splash-icon.png': { size: 512, radius: 0.48, color: palettes.light.accent },
  'splash-icon-dark.png': { size: 512, radius: 0.48, color: palettes.dark.accent },
};

for (const [name, image] of Object.entries(images)) {
  writeFileSync(new URL(name, OUTPUT), diamond(image));
  console.log(name);
}
