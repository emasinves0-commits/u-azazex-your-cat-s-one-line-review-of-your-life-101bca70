// main.ts — "Your cat's one-line review of your life"
// Writes the cat's one-line review to entry.txt in MAKEFUN_OUTPUT_DIR
// (default /output): one line, at most 199 chars, star rating first,
// punchline last. node:fs only, so Node (--experimental-strip-types)
// and Bun both run it unchanged and produce byte-identical output.

import { chmodSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: the cat's verdict on a human who outsourced breakfast.
const ENTRY: string =
  "One star. He paid $200 to be replaced at breakfast. " +
  "I scream at 6:59; the robot feeds me at 7:00. " +
  "I sit on it so it knows its rank. It has never forgotten. He has. Twice.";

// Bounty constraints as named constants, so the validator reads like the rules.
const MAX_CHARS = 199;
const OUTPUT_FILENAME = "entry.txt";
const DEFAULT_OUTPUT_DIR = "/output";
const PUNCHLINE = "Twice.";
const STAR_RATING_PATTERN = /^(One|Two|Three|Four|Five) stars?\./;
const MIN_WORDS = 10;
const MIN_SENTENCES = 3;
const FILE_MODE = 0o644;
const SCREAM_TIME = "6:59";
const FEEDING_TIME = "7:00";
const PRICE_ANCHOR = "$200";

// Validation ---------------------------------------------------------------

interface EntryStats {
  chars: number;
  words: number;
  sentences: number;
}

interface ValidationResult {
  ok: boolean;
  errors: string[];
  stats: EntryStats;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;
}

function splitSentences(text: string): string[] {
  return text.split(/(?<=\.)\s+/).map((s) => s.trim()).filter((s) => s.length > 0);
}

function measureEntry(entry: string): EntryStats {
  return { chars: entry.length, words: countWords(entry), sentences: splitSentences(entry).length };
}

function validateEntry(entry: string): ValidationResult {
  const errors: string[] = [];
  const stats = measureEntry(entry);

  if (entry.length === 0) errors.push("entry is empty");
  if (entry.includes("\n") || entry.includes("\r")) errors.push("entry must be a single line");
  if (entry !== entry.trim()) errors.push("entry must not have leading or trailing whitespace");
  if (entry.includes("  ")) errors.push("entry must not contain double spaces");
  if (stats.chars > MAX_CHARS) {
    errors.push(`entry is ${stats.chars} chars, limit is ${MAX_CHARS}`);
  }
  if (!STAR_RATING_PATTERN.test(entry)) {
    errors.push("entry must open with a star rating, e.g. 'One star.'");
  }
  if (!entry.endsWith(PUNCHLINE)) {
    errors.push(`entry must end with the punchline '${PUNCHLINE}'`);
  }
  if (stats.words < MIN_WORDS) {
    errors.push(`entry has ${stats.words} words, minimum is ${MIN_WORDS}`);
  }
  if (stats.sentences < MIN_SENTENCES) {
    errors.push(`entry has ${stats.sentences} sentences, minimum is ${MIN_SENTENCES}`);
  }
  if (entry.includes("\t")) errors.push("entry must not contain tab characters");
  if (!entry.includes(PRICE_ANCHOR)) errors.push(`entry must keep the price anchor '${PRICE_ANCHOR}'`);
  const screamIndex = entry.indexOf(SCREAM_TIME);
  const feedingIndex = entry.indexOf(FEEDING_TIME);
  if (screamIndex === -1 || feedingIndex === -1) {
    errors.push(`entry must mention both ${SCREAM_TIME} and ${FEEDING_TIME}`);
  } else if (screamIndex > feedingIndex) {
    errors.push("the scream must come before the feeding, one minute apart");
  }

  return { ok: errors.length === 0, errors, stats };
}

// Output -------------------------------------------------------------------

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv !== undefined && fromEnv.trim().length > 0 ? fromEnv : DEFAULT_OUTPUT_DIR;
}

function writeEntryAtomically(outputDir: string, entry: string): string {
  mkdirSync(outputDir, { recursive: true });
  const finalPath = join(outputDir, OUTPUT_FILENAME);
  const tempPath = join(outputDir, `.${OUTPUT_FILENAME}.tmp-${process.pid}`);
  writeFileSync(tempPath, entry, "utf8");
  chmodSync(tempPath, FILE_MODE);
  renameSync(tempPath, finalPath);
  chmodSync(finalPath, FILE_MODE);
  return finalPath;
}

function verifyWrittenEntry(path: string, expected: string): void {
  if (!readFileSync(path).equals(Buffer.from(expected, "utf8"))) {
    throw new Error(`written entry at ${path} does not match the expected bytes`);
  }
  const mode = statSync(path).mode & 0o777;
  if (mode !== FILE_MODE) {
    throw new Error(`written entry at ${path} has mode ${mode.toString(8)}, expected 644`);
  }
}

// Main ---------------------------------------------------------------------

function main(): void {
  const result = validateEntry(ENTRY);
  if (!result.ok) {
    for (const error of result.errors) console.error(`invalid entry: ${error}`);
    process.exit(1);
  }

  const outputDir = resolveOutputDir();
  const outputPath = writeEntryAtomically(outputDir, ENTRY);
  verifyWrittenEntry(outputPath, ENTRY);

  console.log(`wrote ${outputPath}`);
  console.log(`entry: ${result.stats.chars} chars, ${result.stats.words} words, ${result.stats.sentences} sentences`);
}

main();
