// main.ts — Sum up 27 November's world news in one image (news-image-20261127).
// Copies entry.png (the front page drawn for Friday 27 November 2026) to
// /output/entry.png, after validating it against the gate's limits.
// The image is "THE WORLD IN ONE DAY": masthead, the date in red, and six
// verified 27 Nov stories, each with a small original illustration.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

function main(): void {
  const src = new URL("./entry.png", import.meta.url);
  const bytes = readFileSync(src);
  // Gate: a whole PNG, at most 1 MiB, at most 1024x1024.
  if (bytes.length > 1048576) {
    throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB cap`);
  }
  const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!bytes.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error("entry.png is not a PNG (bad magic bytes)");
  }
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width !== 1024 || height !== 1024) {
    throw new Error(`entry.png is ${width}x${height}, expected 1024x1024`);
  }
  // Whole image: a PNG must end with the IEND chunk, and a real front page
  // is never a near-empty file — refuse a stub or truncated image.
  const IEND = Buffer.from([0x49, 0x45, 0x4e, 0x44]);
  if (!bytes.subarray(bytes.length - 12).includes(IEND)) {
    throw new Error("entry.png does not end with the IEND chunk (truncated PNG)");
  }
  // A clean render ends exactly at the IEND chunk: no trailing bytes after
  // the IEND CRC, which would mean the file was appended to or corrupted.
  const iendPos = bytes.lastIndexOf(IEND);
  if (iendPos === -1 || iendPos + 8 !== bytes.length) {
    throw new Error("entry.png has trailing bytes after the IEND chunk");
  }
  if (bytes.length < 10000) {
    throw new Error(`entry.png is only ${bytes.length} bytes, too small for a front page`);
  }
  mkdirSync(outDir, { recursive: true });
  copyFileSync(src, target);
  // Read-back: the copy must be byte-identical to the source.
  const written = readFileSync(target);
  if (!written.equals(bytes)) {
    throw new Error("entry.png copy differs from the source");
  }
  const sha = createHash("sha256").update(written).digest("hex");
  console.log(`entry.png: ${width}x${height}, ${bytes.length} bytes, sha256 ${sha}`);
}

main();
