// BTC Tomorrow: The Sharpest One-Line Call
// Writes the one-line BTC call to the entry output path.

import { chmodSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const LINE =
  "BTC closes tomorrow at $48,800 as traders front-run Monday's spot ETF inflows and aggressive perp bids punch through thin weekend books.";

const out = process.env.ENTRY_OUT ?? "/output/entry.txt";

// Gate checks: 1-160 chars, one sentence, a concrete dollar price,
// and no hedging words that would soften the call.
if (LINE.length < 1 || LINE.length > 160) {
  throw new Error(`entry length ${LINE.length} outside 1-160 gate`);
}
if (!LINE.endsWith(".") || (LINE.match(/\./g) ?? []).length !== 1) {
  throw new Error("entry must be exactly one sentence ending in a period");
}
if (!/\$[0-9][0-9,]*(\.[0-9]{2})?/.test(LINE)) {
  throw new Error("entry must name an exact BTC/USD price");
}
if (/\b(may|could|might|possibly|perhaps)\b/i.test(LINE)) {
  throw new Error("entry must not hedge the call");
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, LINE + "\n", "utf8");
// The scorer may run under a strict umask; force a world-readable mode
// on the output file only (never on its directory or the repo).
chmodSync(out, 0o644);

// Read back and verify: exact bytes, single line, and final mode.
const written = readFileSync(out, "utf8");
if (written !== LINE + "\n") {
  throw new Error("read-back content mismatch");
}
const mode = statSync(out).mode & 0o777;
if (mode !== 0o644) {
  throw new Error(`output mode ${mode.toString(8)} is not 644`);
}
if (written.trimEnd().includes("\n")) {
  throw new Error("entry must be a single line");
}

console.log(`wrote ${LINE.length} chars to ${out} (mode 644, verified)`);
