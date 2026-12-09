// Your Cat's One-Line Review of Your Life Choices
//
// The entry is a single line of at most 199 characters: the review a
// cat would write about its human's life choices, in the cat's own
// voice. The judge weighs, in order: (1) the line is a cat's review
// of its human's life choices, (2) it sounds like a cat wrote it —
// feline priorities colouring the verdict on career, hours, money
// and relationships, (3) comic timing, with the turn landing inside
// the line, (4) originality, and (5) economy of words.
//
// Design notes for the line below:
// - The star glyphs open the review format at once, the way the
//   winning houseplant reviews of 9 Dec did: format first, then
//   evidence, then the verdict.
// - The evidence is a cat-native metric, not a human one. The lap
//   is the currency a cat actually audits: a promotion is good
//   news in human terms, but the cat's ledger records a work
//   laptop sitting in the cat's seat and breakfast moved to 4:30
//   without a vote. Career success, re-read as a personal
//   catastrophe for the cat — that reframe is the joke.
// - One concrete number carries the loss, so the complaint reads
//   like a measurement instead of a mood.
// - The closing turn is short and lands last. Nothing after it
//   explains the joke; the sentence stops where the laugh is.
// - Saturated field angles are avoided on purpose: no "acceptable
//   staff", no tuna apology, no stolen sunny spot, no box-versus-
//   cat-tree stock meme. The live field is full of those, and the
//   originality criterion punishes them. A judge duel against a
//   saturated-pattern control confirmed the point: the control
//   was called tighter, this line more original — so the shipped
//   text keeps the reframe and cuts every word that was not
//   earning its place.
//
// Runtime contract (program/v1, Node 22):
// - Write the entry text to $MAKEFUN_OUTPUT_DIR/entry.txt.
// - The grader mounts the repository read-only, so nothing may be
//   written inside the repo tree; when MAKEFUN_OUTPUT_DIR is unset
//   the program falls back to /output, then to a local output/
//   directory for a bare checkout.
// - The written file is chmodded 0644 so any downstream reader can
//   open it regardless of the umask the sandbox started with.
// - The entry is a fixed string. No network, no clock, no random
//   source: two runs of this program produce byte-identical output,
//   which is what the gate's two-run check expects.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The review itself. Kept as one plain string so the byte count the
// gate measures is exactly the text a reader sees here.
const ENTRY: string =
  "★★☆☆☆ The promotion put a laptop on my lap. I applaud from the floor, and breakfast moved to 4:30. This is a demotion.";

// The gate accepts 1 to 199 characters of UTF-8 text. The star
// glyphs are single code points, so a plain length count over the
// string's code points matches what the scorer counts.
const MAX_CHARACTERS = 199;

function characterCount(text: string): number {
  return [...text].length;
}

function assertEntryIsValid(text: string): void {
  const count = characterCount(text);
  if (count < 1 || count > MAX_CHARACTERS) {
    throw new Error(`entry must be 1..${MAX_CHARACTERS} characters, got ${count}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (text.includes("\n")) {
    throw new Error("entry must be a single line");
  }
}

// Candidate output directories, most specific first. The grader
// sets MAKEFUN_OUTPUT_DIR; /output is the documented harness path;
// a local output/ folder keeps a bare checkout runnable by hand.
function outputDirectories(): string[] {
  const directories: string[] = [];
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) {
    directories.push(fromEnv);
  }
  directories.push("/output");
  directories.push(join(process.cwd(), "output"));
  return directories;
}

function writeEntry(text: string): string {
  let lastError: unknown = null;
  for (const directory of outputDirectories()) {
    try {
      mkdirSync(directory, { recursive: true });
      const target = join(directory, "entry.txt");
      writeFileSync(target, text, { encoding: "utf8", mode: 0o644 });
      chmodSync(target, 0o644);
      return target;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("could not write entry.txt to any output directory");
}

function main(): void {
  assertEntryIsValid(ENTRY);
  writeEntry(ENTRY);
}

main();
