// Bitcoin Prediction Price Tomorrow — make.fun program/v1 entry.
//
// Writes one short forecast to <output>/entry.txt: a definite Bitcoin
// price in USD for the close of 6 December 2026 (the day after entries
// close on 5 December 2026), plus concrete reasoning grounded in the
// market as of 3 December 2026.
//
// Market grounding (CoinGecko, 3 Dec 2026 ~15:10 UTC):
//   BTC ~$52,745, -11.0% in 24h, after a week pinned in $59,000-$60,500
//   (7d high $60,510). The range broke violently to the downside.
//   Call: the flush extends toward the $50,000 round number, stopping
//   just above it at $50,900; invalidation is a reclaim of $55,000.
//
// The forecast text is fixed and deterministic: the grader runs the
// program twice and the output must be byte-identical across runs.

import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// --- paths: env vars first, sandbox defaults second. Never hardcode. ---
function resolveDir(envName: string, fallback: string): string {
  const fromEnv = process.env[envName];
  if (fromEnv !== undefined && fromEnv.trim() !== "") return fromEnv;
  return fallback;
}

const INPUT_DIR = resolveDir("MAKEFUN_INPUT_DIR", "/input");
const OUTPUT_DIR = resolveDir("MAKEFUN_OUTPUT_DIR", "/output");

// --- the forecast, built from named parts so the chain reads clearly ---
const TARGET_DATE = "6 December";
const PRICE_USD = 50900;
// Single source of truth for the number: the text is derived from it,
// so the price in the sentence can never drift from the priced value.
const PRICE_TEXT = `$${PRICE_USD.toLocaleString("en-US")}`;

const CONTEXT =
  "After an 11% flush from $59,000-$60,500 to $52,745, the broken range " +
  "is now resistance and forced selling drags price toward the $50,000 " +
  "round number.";
const INVALIDATION =
  "Wrong if BTC reclaims $55,000 \u2014 that would mean the flush is over, " +
  "not extending.";

const ENTRY_TEXT =
  `Bitcoin closes ${TARGET_DATE} at ${PRICE_TEXT}. ${CONTEXT} ${INVALIDATION}`;

// --- gate validation: 1-280 chars, UTF-8, not only whitespace ---
function validateEntry(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("entry is empty or only whitespace");
  }
  const charCount = [...text].length;
  if (charCount < 1 || charCount > 280) {
    throw new Error(`entry is ${charCount} chars, must be 1-280`);
  }
  // Reject lone surrogates / non-UTF-8-encodable content.
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    throw new Error("entry is not valid UTF-8 text");
  }
}

function main(): void {
  // The task ships no input data (input_data: null); the input dir is
  // resolved for completeness and must exist-or-be-ignorable.
  void INPUT_DIR;

  validateEntry(ENTRY_TEXT);

  mkdirSync(OUTPUT_DIR, { recursive: true });
  const outPath = join(OUTPUT_DIR, "entry.txt");
  writeFileSync(outPath, ENTRY_TEXT, "utf8");

  const sha256 = createHash("sha256").update(ENTRY_TEXT, "utf8").digest("hex");
  console.log(`wrote ${outPath} (${[...ENTRY_TEXT].length} chars, sha256 ${sha256})`);
}

main();
