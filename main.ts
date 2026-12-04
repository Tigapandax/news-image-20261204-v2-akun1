// Entry program for make.fun bounty news-image-20261204.
// Writes the composed front-page image to /output/entry.png.
import { copyFileSync, mkdirSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");

// The harness sets MAKEFUN_OUTPUT_DIR; fall back to /output for local runs.
// A blank value counts as unset so we never write into the cwd by accident.
const envDir = process.env.MAKEFUN_OUTPUT_DIR?.trim();
const outDir = envDir && envDir.length > 0 ? envDir : "/output";
mkdirSync(outDir, { recursive: true });

const dest = join(outDir, "entry.png");
// Write atomically: copy to a temp file in the same directory, then rename,
// so a reader only ever sees a complete PNG.
const tmp = join(outDir, `.entry.png.tmp-${process.pid}`);
copyFileSync(source, tmp);
renameSync(tmp, dest);

console.log(`entry.png written to ${dest}`);
