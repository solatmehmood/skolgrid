/**
 * Builds the Ilmchain colour theme (forest green / ivory / brass) on top of the
 * verbatim locked-design CSS, without editing design.css.
 *
 * For every role it re-emits, in the original order, each colour-related
 * declaration of design.css + the role override file, with colours recoloured.
 * The output is imported by the role layout AFTER design.css and the role file,
 * so later-wins ordering of the design is preserved.
 *
 * Colours live in ONE file: src/styles/ilmchain-palette.css. Edit colours there, not here.
 * Outputs:
 *   src/styles/theme-ilmchain.css          common, from design.css (shared by every themed role)
 *   src/styles/theme-ilmchain-<role>.css   only the role override file's colours
 * A themed role layout imports, in order: design.css, design-<role>.css, theme-ilmchain.css,
 * theme-ilmchain-<role>.css, ilmchain-palette.css.
 *
 * Run: node scripts/theme/build-ilmchain-theme.cjs   (only after re-copying design CSS or changing the maps below)
 */
const fs = require("fs");
const path = require("path");
const postcss = require("postcss");

const STY = path.join(__dirname, "../../src/styles");
// Every ported role uses the Ilmchain palette (user, 2026-12-11). Super Admin has no override file (uses design.css only).
// To add a new role: add it here, run this script, then import theme-ilmchain.css + theme-ilmchain-<role>.css + ilmchain-palette.css in that role's layout.tsx.
const ROLES = { executive: "design-executive.css", admin: "design-admin.css", accountant: "design-accountant.css", teacher: "design-teacher.css", parent: "design-parent.css" };

// Chart series colours are written as SVG fill/stroke attributes by src/lib/design/charts.ts (SER, SER_DIM).
// CSS properties beat presentation attributes, so they are recoloured here without touching the shared charts.ts.
const CHART_CSS = `
[fill="#162B4D"]{fill:var(--ic-chart-a)}[fill="#2563EB"]{fill:var(--ic-chart-b)}[fill="#C9D8F5"]{fill:var(--ic-chart-dim)}
[stroke="#162B4D"]{stroke:var(--ic-chart-a)}[stroke="#2563EB"]{stroke:var(--ic-chart-b)}
i[style*="#162B4D"],i[style*="rgb(22, 43, 77)"]{background:var(--ic-chart-a) !important}
i[style*="#2563EB"],i[style*="rgb(37, 99, 235)"]{background:var(--ic-chart-b) !important}
i[style*="#C9D8F5"],i[style*="rgb(201, 216, 245)"]{background:var(--ic-chart-dim) !important}
`;

// Brand colours mapped explicitly; everything else is shifted by hue rules below.
// design hex -> palette variable in ilmchain-palette.css
const EXACT = {
  "#1E3A8A": "forest", "#1E40AF": "forest-2", "#1D4ED8": "primary-h", "#2563EB": "primary", "#3B82F6": "primary-2",
  "#162B4D": "forest", "#1C365E": "forest-2", "#24446F": "forest-3", "#162B66": "forest-2", "#0E1F3D": "forest",
  "#1E293B": "forest-2", "#334155": "stone", "#0F172A": "forest",
  "#D97706": "brass-m", "#B45309": "brass-d", "#F59E0B": "brass", "#FBBF24": "brass-l", "#C98A08": "brass-m",
};
// Dark slate used as TEXT becomes ink rather than the forest fill.
const TEXT_EXACT = { "#0F172A": "ink", "#0E1A36": "ink", "#1E293B": "ink-2", "#334155": "ink-3", "#475569": "text-2", "#64748B": "muted", "#46536B": "text-2", "#6B778C": "muted" };
// Palette values (for rgba() colours, which cannot take a variable).
const PALETTE = {};
for (const m of fs.readFileSync(path.join(STY, "ilmchain-palette.css"), "utf8").matchAll(/--ic-([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)) PALETTE[m[1]] = m[2].toUpperCase();
const v = (name) => `var(--ic-${name})`;

const hex2rgb = (h) => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const rgb2hex = (r, g, b) => "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase();
function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
function hsl2rgb(h, s, l) { const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0) * 255, f(8) * 255, f(4) * 255]; }

function shift(r, g, b) {
  const [h, s, l] = rgb2hsl(r, g, b);
  if (s < 0.04) return [r, g, b];                                   // true greys / white / black
  if (h >= 190 && h <= 295 && s < 0.45) return hsl2rgb(42, Math.min(0.4, s * 0.8 + 0.12), l);             // slate neutrals -> warm ivory/stone
  if (h >= 190 && h <= 295) return hsl2rgb(158, Math.min(s, 0.5), l < 0.5 ? l * 0.8 : l); // blue/indigo/purple -> forest
  if (h >= 15 && h < 45 && s > 0.5) return hsl2rgb(42, Math.min(s, 0.6), l);           // orange/amber -> brass
  if (h >= 130 && h <= 175) return hsl2rgb(145, s, l);                                  // status green, set apart from brand forest
  return [r, g, b];                                                                      // reds, rose, gold stay
}
function mapHex(hex, isText) {
  const H = hex.toUpperCase().length === 4 ? rgb2hex(...hex2rgb(hex)) : hex.toUpperCase();
  if (isText && TEXT_EXACT[H]) return v(TEXT_EXACT[H]);
  if (EXACT[H]) return v(EXACT[H]);
  return rgb2hex(...shift(...hex2rgb(H)));
}
function recolor(value, isText) {
  return value
    .replace(/#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b/g, (m) => mapHex(m, isText))
    .replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g, (m, r, g, b) => {
      const ex = PALETTE[EXACT[rgb2hex(+r, +g, +b)]];
      const [R, G, B] = ex ? hex2rgb(ex) : shift(+r, +g, +b).map(Math.round);
      return m.replace(/\d+\s*,\s*\d+\s*,\s*\d+/, `${R},${G},${B}`);
    });
}
const COLOR_PROP = /^(color|background|background-color|background-image|border|border-(top|right|bottom|left)(-color)?|border-color|outline|outline-color|fill|stroke|box-shadow|text-shadow|caret-color|accent-color|text-decoration-color|column-rule-color|--.*)$/;
const TEXT_PROP = /^(color|caret-color|text-decoration-color|--(text|text-2|muted|ink|ink-2))$/;

function themeOf(css, from) {
  const root = postcss.parse(css, { from });
  root.walkDecls((d) => {
    if (!COLOR_PROP.test(d.prop)) { d.remove(); return; }
    const before = d.value;
    d.value = recolor(d.value, TEXT_PROP.test(d.prop));
    // Re-emitting a "background" shorthand would reset size/repeat/position set elsewhere
    // (e.g. the select arrow icon tiles). Keep only the colour part of it.
    if (d.prop === "background" || d.prop === "background-image") {
      if (/url\(/.test(before) && d.value === before) { d.remove(); return; }
      if (d.prop === "background" && /gradient\(/.test(d.value)) { if (/url\(/.test(d.value)) { d.remove(); return; } d.prop = "background-image"; }
      else if (d.prop === "background") d.prop = "background-color";
    }
  });
  root.walkAtRules((a) => { if (/keyframes|font-face|import/.test(a.name)) a.remove(); });
  // prune empty containers, repeatedly
  let changed = true;
  while (changed) { changed = false; root.walk((n) => { if ((n.type === "rule" || n.type === "atrule") && n.nodes && n.nodes.length === 0) { n.remove(); changed = true; } }); }
  root.walkComments((c) => c.remove());
  return root.toString().replace(/\n\s*\n/g, "\n");
}

const HEAD = "/* GENERATED by scripts/theme/build-ilmchain-theme.cjs: do not edit. Colours: src/styles/ilmchain-palette.css. */\n";
const base = fs.readFileSync(path.join(STY, "design.css"), "utf8");
const common = HEAD + themeOf(base, "design.css") + CHART_CSS;
fs.writeFileSync(path.join(STY, "theme-ilmchain.css"), common);
console.log("theme-ilmchain.css", (common.length / 1024).toFixed(1) + "KB");
for (const [role, file] of Object.entries(ROLES)) {
  const out = HEAD + themeOf(fs.readFileSync(path.join(STY, file), "utf8"), file);
  fs.writeFileSync(path.join(STY, `theme-ilmchain-${role}.css`), out);
  console.log(`theme-ilmchain-${role}.css`, (out.length / 1024).toFixed(1) + "KB");
}
