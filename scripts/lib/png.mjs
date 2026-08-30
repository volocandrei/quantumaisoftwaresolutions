/**
 * A MINIMAL PNG ENCODER
 *
 * Extracted from make-og.mjs when a second script needed to write a PNG. A CRC
 * table, a chunk writer and a deflate call are exactly the kind of thing that
 * gets copied once and then diverges, with the copy nobody is looking at
 * quietly producing files that fail validation in one viewer.
 *
 * WHY THIS EXISTS AT ALL, rather than `sharp` or `canvas`: a PNG is a
 * CRC-checked container around a zlib stream, and zlib is already in Node.
 * Pulling in an image library to write a gradient would add a native binary and
 * a multi-megabyte install to a build with four production dependencies. See
 * docs/SECURITY.md, Supply chain.
 *
 * Truecolour 8-bit, no alpha, no interlace. That is all either caller needs,
 * and every extra mode is another branch to get wrong.
 */
import { deflateSync } from "node:zlib";

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

/**
 * @param {number} width
 * @param {number} height
 * @param {Buffer} rgb  width * height * 3 bytes, row-major, 8 bits per channel.
 * @returns {Buffer} a complete PNG file.
 */
export function encodePng(width, height, rgb) {
  const expected = width * height * 3;
  if (rgb.length !== expected) {
    throw new Error(
      `encodePng — expected ${expected} bytes for ${width}x${height}, got ${rgb.length}`,
    );
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type 2: truecolour
  ihdr[10] = 0; // deflate
  ihdr[11] = 0; // adaptive filtering
  ihdr[12] = 0; // no interlace

  // Each scanline is prefixed with its filter byte. Filter 0 (none) keeps the
  // encoder trivial; the deflate pass still gets this down to a few tens of KB
  // because the images are smooth gradients.
  const stride = width * 3;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    rgb.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
