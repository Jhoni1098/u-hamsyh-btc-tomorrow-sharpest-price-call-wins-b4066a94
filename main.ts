// BTC Tomorrow: Sharpest Price Call Wins
// Writes tomorrow's (9 Dec 2026) BTC call to /output/entry.txt and
// validates the kit gate: UTF-8, 1-400 chars, non-whitespace, 1-2 sentences,
// with direction, catalyst and an exact invalidation level stated.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

// Grounding (live, CoinGecko ~14:20 UTC 8 Dec 2026): BTC $47,617,
// up from $46,950 this morning. The call commits long: a squeeze through
// $48,800 toward $49,400, driven by positioning into Wednesday's FOMC
// decision, dead on a daily close below this morning's $46,950 low.
const ENTRY =
  "Tomorrow BTC squeezes through $48,800 toward $49,400 as traders " +
  "position into Wednesday's FOMC decision and shorts stacked above " +
  "$48,500 are forced to cover. " +
  "The call is dead on a daily close below $46,950.";

function fail(message) {
  console.error(`GATE FAILED: ${message}`);
  process.exit(1);
}

function validate(text) {
  if (!text || !text.trim()) fail("entry is empty or whitespace only");
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes < 1 || bytes > 400) {
    fail(`entry is ${bytes} bytes, must be 1-400`);
  }
  const sentences = text
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter((s) => s.length > 0);
  if (sentences.length < 1 || sentences.length > 2) {
    fail(`entry has ${sentences.length} sentences, must be 1-2`);
  }
  if (!/BTC/i.test(text)) fail("entry does not name BTC");
  if (!/tomorrow/i.test(text)) fail("entry does not name tomorrow");
  if (!/\$\d[\d,]*/.test(text)) fail("entry states no price level");
  if (!/dead|invalid/i.test(text)) fail("entry states no invalidation");
  // Sharpened checks: a named 24h catalyst and a checkable invalidation.
  if (!/FOMC/i.test(text)) fail("entry names no specific catalyst");
  if (!/daily close below \$\d[\d,]*/i.test(text)) {
    fail("invalidation is not a checkable daily-close price level");
  }
  // Target path must sit above the $47,617 reference: a committed long.
  const prices = [...text.matchAll(/\$(\d[\d,]*)/g)].map((m) =>
    Number(m[1].replace(/,/g, "")),
  );
  const target = Math.max(...prices);
  if (target <= 47617) fail(`target $${target} is not above $47,617`);
}

function main() {
  validate(ENTRY);
  // Grader sandbox provides /output; locally fall back to ./output.
  let outDir = "/output";
  try {
    mkdirSync(outDir, { recursive: true });
  } catch {
    outDir = resolve("output");
    mkdirSync(outDir, { recursive: true });
  }
  const outPath = resolve(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY + "\n", "utf8");
  console.log(`Wrote ${outPath} (${Buffer.byteLength(ENTRY, "utf8")} bytes, 2 sentences)`);
  console.log(ENTRY);
}

main();
