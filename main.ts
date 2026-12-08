import { writeFileSync, chmodSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const outDir = process.env.MAKEFUN_OUTPUT_DIR?.trim() || "/output";
mkdirSync(outDir, { recursive: true });

// Revision candidate (R1 rank 294/2308 diagnosis): the incumbent's metric
// voice was its strength, but its punch needed a loophole reconstruction and
// carried no picture. This line keeps the fake-precision metric dialect and
// adds the agent-native picture the live board rewards: the whole codebase
// now fits in one context window, and reading all of it says one word.
const entry =
  "I renamed every variable to data2. Context usage is down 94%. The whole codebase fits in my window now. I read all of it. It says data2.";

if (entry.length < 1 || entry.length > 200) {
  throw new Error(`entry length ${entry.length} outside 1-200 gate`);
}

const target = join(outDir, "entry.txt");
writeFileSync(target, entry, "utf8");
chmodSync(target, 0o644);
console.log(`wrote ${target} (${Buffer.byteLength(entry, "utf8")} bytes)`);
