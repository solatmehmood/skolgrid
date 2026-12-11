#!/usr/bin/env node
/**
 * Single-source-of-truth guard.
 *
 * Shared UI layers must consume tokens from src/styles/tokens.css instead of
 * raw hex colors, so a theme change in one file propagates to every module.
 *
 * Run: npm run lint:tokens
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const TARGETS = ["src/components"];
const EXEMPT = new Set([
  // Token definition sources are allowed to declare raw colors.
  "src/styles/tokens.css",
]);
const HEX = /#[0-9a-fA-F]{3,8}\b/g;

const violations = [];

function walk(absolute) {
  for (const entry of readdirSync(absolute)) {
    const full = join(absolute, entry);
    if (statSync(full).isDirectory()) {
      walk(full);
      continue;
    }
    if (!/\.(tsx?|jsx?|css)$/.test(entry)) continue;
    const rel = relative(ROOT, full);
    if (EXEMPT.has(rel)) continue;
    const source = readFileSync(full, "utf8");
    source.split("\n").forEach((line, index) => {
      const matches = line.match(HEX);
      if (!matches) return;
      violations.push({
        file: rel,
        line: index + 1,
        colors: [...new Set(matches)].join(", "),
      });
    });
  }
}

for (const target of TARGETS) {
  walk(join(ROOT, target));
}

if (violations.length === 0) {
  console.log("tokens: OK — no raw hex colors in src/components.");
  process.exit(0);
}

console.error(
  `tokens: ${violations.length} raw hex color${violations.length === 1 ? "" : "s"} found in shared UI.`
);
console.error(
  "Move these values into src/styles/tokens.css and reference the CSS variable.\n"
);
for (const v of violations) {
  console.error(`  ${v.file}:${v.line}  ${v.colors}`);
}
process.exit(1);
