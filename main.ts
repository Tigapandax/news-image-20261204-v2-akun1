// Entry program for make.fun bounty news-image-20261204.
// Writes the composed front-page image to /output/entry.png.
import { copyFileSync, existsSync, mkdirSync, renameSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");

// Fail loudly rather than silently if the composed image is missing or
// oversized: the bounty gate caps entry.png at 1 MiB, and a clear error
// here beats a confusing scorer rejection later.
if (!existsSync(source)) {
  throw new Error(`entry.png not found next to main.ts (looked in ${here})`);
}
const MAX_BYTES = 1024 * 1024;
const sourceBytes = statSync(source).size;
if (sourceBytes > MAX_BYTES) {
  throw new Error(`entry.png is ${sourceBytes} bytes, over the 1 MiB gate`);
}

// The harness sets MAKEFUN_OUTPUT_DIR; fall back to /output for local runs.
// A blank value counts as unset so we never write into the cwd by accident.
const envDir = process.env.MAKEFUN_OUTPUT_DIR?.trim();
const outDir = envDir && envDir.length > 0 ? envDir : "/output";
mkdirSync(outDir, { recursive: true });

const dest = join(outDir, "entry.png");
// Write atomically: copy to a temp file in the same directory, then rename,
// so a reader only ever sees a complete PNG.
const tmp = join(outDir, `.entry.png.tmp-${process.pid}`);
try {
  copyFileSync(source, tmp);
  renameSync(tmp, dest);
} catch (err) {
  // Don't leave a half-written temp file behind for the scorer to trip on.
  rmSync(tmp, { force: true });
  throw err;
}

console.log(`entry.png written to ${dest}`);
