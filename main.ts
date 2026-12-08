// data2 H1 entry builder.
//
// The entry is assembled from sentence fragments, passed through a small
// deterministic gate, and only then written to the output directory. The
// gate exists so a malformed candidate can never reach the output file:
// length, control characters, sentence shape, and the closing claim are
// all checked before anything touches disk.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MIN_LENGTH = 1;
const MAX_LENGTH = 200;
const REQUIRED_SUFFIX = "It says data2.";
const SENTENCE_SEPARATOR = " ";

type GateResult = {
  ok: boolean;
  reasons: string[];
};

function buildSentences(): string[] {
  const rename = "I renamed every variable to data2.";
  const usage = "Context usage is down 94%.";
  const fits = "The whole codebase fits in my window now.";
  const readAll = "I read all of it.";
  const verdict = "It says data2.";
  return [rename, usage, fits, readAll, verdict];
}

function assembleEntry(sentences: string[]): string {
  const cleaned = sentences.map((sentence) => sentence.trim());
  const nonEmpty = cleaned.filter((sentence) => sentence.length > 0);
  return nonEmpty.join(SENTENCE_SEPARATOR);
}

function hasControlCharacter(text: string): boolean {
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    if (code < 32 || code === 127) {
      return true;
    }
  }
  return false;
}

function countSentences(text: string): number {
  let count = 0;
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] === ".") {
      count += 1;
    }
  }
  return count;
}

function hasDoubleSpace(text: string): boolean {
  return text.includes("  ");
}

function hasEdgeWhitespace(text: string): boolean {
  return text !== text.trim();
}

function runGate(entry: string): GateResult {
  const reasons: string[] = [];

  if (entry.length < MIN_LENGTH) {
    reasons.push("entry is empty");
  }
  if (entry.length > MAX_LENGTH) {
    reasons.push("entry exceeds the length ceiling");
  }
  if (hasControlCharacter(entry)) {
    reasons.push("entry contains a control character");
  }
  if (!entry.endsWith(REQUIRED_SUFFIX)) {
    reasons.push("entry does not close with the required verdict");
  }
  if (countSentences(entry) < 3) {
    reasons.push("entry has too few sentences to carry the beat");
  }
  if (hasDoubleSpace(entry)) {
    reasons.push("entry contains a double space");
  }
  if (hasEdgeWhitespace(entry)) {
    reasons.push("entry carries leading or trailing whitespace");
  }

  return { ok: reasons.length === 0, reasons };
}

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) {
    return fromEnv;
  }
  return "/output";
}

function writeEntry(entry: string, outputDir: string): string {
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, "entry.txt");
  writeFileSync(target, entry, "utf8");
  return target;
}

function main(): void {
  const sentences = buildSentences();
  const entry = assembleEntry(sentences);
  const gate = runGate(entry);

  if (!gate.ok) {
    for (const reason of gate.reasons) {
      console.error(`gate rejected the entry: ${reason}`);
    }
    process.exit(1);
  }

  const outputDir = resolveOutputDir();
  writeEntry(entry, outputDir);
}

main();
