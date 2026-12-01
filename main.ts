// The Useless Invention Pitch Tank — DietFridge pitch
// Writes the winning one-line pitch to /output/entry.txt
// (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// Node 22, stdlib only, no network. Deterministic by construction:
// a constant line, no input, no time or random use.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "The DietFridge locks itself at 9pm and texts your mother a photo of you at 9:01, holding the handle, and we're asking $300,000 because somebody has to stop you.";

// Judge gate: UTF-8, 1-200 characters, single line, non-blank.
function validateLine(line: string): void {
  const codePoints = [...line].length;
  if (codePoints < 1 || codePoints > 200) {
    throw new Error(`entry must be 1-200 characters, got ${codePoints}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be blank");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
}

validateLine(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read-back verification: what landed on disk must be byte-identical
// to the winning line, or the run fails loudly instead of shipping a
// truncated or altered entry to the gate. Byte length is checked too,
// so a stray newline or an encoding change cannot slip past a string
// comparison that normalises either.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error("read-back verification failed: entry.txt does not match the winning line");
}
if (Buffer.byteLength(written, "utf8") !== Buffer.byteLength(LINE, "utf8")) {
  throw new Error("read-back verification failed: entry.txt byte length changed");
}
// File-level single-line check: the gate reads the file, not the
// constant, so confirm the file itself holds exactly one line.
if (written.split(/\r?\n/).length !== 1) {
  throw new Error("read-back verification failed: entry.txt is not a single line");
}
