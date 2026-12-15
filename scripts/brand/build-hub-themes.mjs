/**
 * THE THEMES OF THE STUDENT'S SPACE (owner, 2026-12-15: « build the four themes … in addition to the current one »;
 * the validated candidates: docs/reports/mockups/hors-lecons/candidat-0.20*.html). A theme is a DRESS over the same
 * screens: frames, block shadows, the fill of the main buttons. The landscapes, the layouts and the drawings never
 * change.
 *
 * The overrides are COMPUTED from the hub's own style files, so a rule added there gets its dress in every theme the
 * next time this runs: every frame and every block shadow drawn in the brand blue is found and re-dressed.
 *   node scripts/brand/build-hub-themes.mjs   →   apps/web/src/features/hub/hubThemes.css
 * Active while `body[data-hub-theme]` names a theme (features/hub/hubThemes.js); « jeu », today's look, has no
 * override. A rule a computed dress cannot reach is written by hand in EXTRA below.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const WEB = new URL('../../apps/web/src/', import.meta.url);
const SOURCES = ['features/hub/hub.css', 'features/hub/hubPages.css', 'features/hub/hubDoors.css', 'features/hub/studentSkin.css', 'components/common/gameRail.css',
  // pages that open beside the bar, in the hub's colours (the lesson worlds and the lab's puzzle scenes are not themed)
  'features/plan/plan.css', 'features/revision/chapterStreet.css', 'features/revision/revisionDeck.css', 'features/brevet/brevet.css',
  'features/compass/journey/journey.css', 'features/thinkingLab/space/space.css'];
const OUT = new URL('features/hub/hubThemes.css', WEB);

const LINE = /var\(--(gr-|sk-)?line(-d)?\)/;
const inkOf = (prefix = '') => `var(--${prefix || ''}ink)`;
const sunOf = (prefix = '') => (prefix === 'gr-' ? 'var(--gr-sun)' : prefix === 'sk-' ? 'var(--sk-sun)' : 'var(--sun)');

/* ---------- a tiny CSS reader: rules, and @media blocks that hold rules; keyframes and comments are skipped ---------- */
function parse(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    const head = css.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < css.length && depth) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') depth--;
      j++;
    }
    const body = css.slice(open + 1, j - 1);
    if (head.startsWith('@media')) out.push({ media: head, rules: parse(body) });
    else if (!head.startsWith('@')) out.push({ sel: head.replace(/\s+/g, ' '), decls: body.split(';').map((d) => d.replace(/\s+/g, ' ').trim()).filter(Boolean) });
    i = j;
  }
  return out;
}

/* ---------- the shadows of a rule ---------- */
function splitShadows(v) {
  const parts = [];
  let depth = 0;
  let cur = '';
  for (const ch of v) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}
/** `X Y 0 COLOR` with no spread: a block shadow under the piece (the game's « thickness »). */
const blockOf = (s) => {
  const m = s.match(/^(-?[\d.]+)(?:px)? (-?[\d.]+)px 0 (var\(--[\w-]+\)|#[0-9a-f]+)$/i);
  return m && LINE.test(m[3]) ? { x: +m[1], y: +m[2], color: m[3], prefix: m[3].match(LINE)[1] } : null;
};

const round5 = (n) => Math.max(0.5, Math.round(n * 2) / 2);
const SOFT = {
  rest: '0 1px 3px rgba(22,32,61,.08),0 8px 22px rgba(40,60,140,.18)',
  up: '0 2px 5px rgba(22,32,61,.08),0 14px 30px rgba(40,60,140,.24)',
  down: '0 1px 2px rgba(22,32,61,.14),0 3px 8px rgba(40,60,140,.16)',
};
const softFor = (y, base) => (y <= 2 ? SOFT.down : base !== null && y > base ? SOFT.up : SOFT.rest);

/** The y of each selector's resting block shadow, so a hover (bigger) and a press (smaller) can be told apart. */
const restY = new Map();

/**
 * The dress of one rule in one theme: the declarations to write, or [] when nothing changes.
 * `facts`: what the rule draws — a framed piece (border in the brand blue), a block shadow, a blue fill under white text.
 */
function dress(theme, rule) {
  const out = [];
  let border = null;
  let shadow = null;
  let fill = false;
  let whiteText = false;
  for (const d of rule.decls) {
    const k = d.indexOf(':');
    const prop = d.slice(0, k).trim();
    const val = d.slice(k + 1).trim();
    if (/^border(-(top|bottom|left|right))?$/.test(prop) && LINE.test(val)) {
      const w = val.match(/([\d.]+)px/);
      // a border wider than a frame draws a SHAPE (a triangle, a wipe): it is never re-dressed
      if (!w || +w[1] <= 6) border = { prop, width: w ? +w[1] : 0, val, prefix: val.match(LINE)[1] };
    } else if (prop === 'border-color' && LINE.test(val)) border = border || { prop: 'border-color', width: null, val, prefix: val.match(LINE)[1] };
    else if (prop === 'box-shadow') {
      const parts = splitShadows(val);
      const blocks = parts.map(blockOf);
      if (blocks.some(Boolean)) shadow = { parts, blocks };
    } else if (/^background(-color)?$/.test(prop) && LINE.test(val) && !/gradient/.test(val)) fill = val.match(LINE)[1] ?? '';
    else if (prop === 'color' && /^(#fff(fff)?|var\(--cream\)|white)$/i.test(val)) whiteText = true;
  }
  if (!border && !shadow && fill === false) return out;

  const key = rule.sel.replace(/:(hover|active|focus-visible)[^ ,]*/g, '');
  const base = restY.get(key) ?? null;
  const piece = Boolean(shadow) || (border && border.width >= 4);

  if (theme === 'adouci') {
    if (border && border.width >= 3) out.push(`${border.prop}-width:${round5(border.width * 0.75)}px`.replace('border-width', 'border-width').replace(/^(border-(top|bottom|left|right))-width/, '$1-width'));
    if (shadow) out.push(`box-shadow:${shadow.parts.map((p, k) => (shadow.blocks[k] ? `${Math.round(shadow.blocks[k].x * 0.6)}px ${Math.max(1, Math.round(shadow.blocks[k].y * 0.65))}px 0 ${shadow.blocks[k].color}` : p)).join(',')}`);
  }
  if (theme === 'doux' || theme === 'verre') {
    if (border && piece) out.push(theme === 'verre' ? `${border.prop === 'border-color' ? 'border-color' : `${border.prop}-color`}:rgba(255,255,255,.92)` : `${border.prop === 'border-color' ? 'border-color' : `${border.prop}-color`}:transparent`);
    if (shadow) {
      const rest = shadow.parts.filter((p, k) => !shadow.blocks[k]);
      const y = shadow.blocks.find(Boolean).y;
      out.push(`box-shadow:${[...rest, softFor(y, base)].join(',')}`);
    }
  }
  if (theme === 'encre') {
    if (border) out.push(`${border.prop === 'border-color' ? 'border-color' : `${border.prop}-color`}:${inkOf(border.prefix)}`);
    if (shadow) out.push(`box-shadow:${shadow.parts.map((p, k) => (shadow.blocks[k] ? `${shadow.blocks[k].x}px ${shadow.blocks[k].y}px 0 ${inkOf(shadow.blocks[k].prefix)}` : p)).join(',')}`);
    if (fill !== false && whiteText) out.push(`background:${sunOf(fill)}`, `color:${inkOf(fill)}`);
  }
  // a hover/active rule names only its shadow: border fixes above come from its resting rule
  return out.map((d) => d.replace(/border-(top|bottom|left|right)-color-color/, 'border-$1-color'));
}

/** `sel` under the theme: `body[data-hub-theme=x] .hb-…`, or the attribute added to a selector that starts on <body>. */
const scope = (theme, sel) =>
  sel
    .split(',')
    .map((s) => s.trim())
    .map((s) => (s.startsWith('body') ? s.replace(/^body/, `body[data-hub-theme="${theme}"]`) : `body[data-hub-theme="${theme}"] ${s}`))
    .join(',');

/* ---------- what a computed dress cannot reach ---------- */
const PILLS = '.hb-btn,.hb-sb,.hb-chip,.hb-play,.hb-stand .hb-enter,.hb-gcard .hb-go,.hb-grades button,.hb-tabs button,.hb-fch,.hb-mapcard .hb-go,.hb-find';
const GLASS = 'backdrop-filter:blur(14px) saturate(1.3);-webkit-backdrop-filter:blur(14px) saturate(1.3)';
const EXTRA = {
  adouci: `
.hb-play{scale:.86}
.hub .pl-board{border-width:2.5px;box-shadow:0 5px 0 #9fb0d8}
.gr-rail .gr-pic{border-width:2.5px}.gr-rail .gr-stop b,.gr-rail .gr-stop em{border-width:2px}`,
  doux: `
${PILLS}{border-radius:999px}
.hb-btn,.hb-sb,.hb-play{border-color:transparent}
.gr-rail .gr-pic,.gr-rail .gr-logo,.gr-rail .gr-tool{border-color:transparent;box-shadow:0 3px 12px rgba(40,60,140,.2)}
.gr-rail .gr-stop b{border-color:transparent;background:transparent;color:var(--gr-ink)}
.gr-rail .gr-stop.gr-on b{background:transparent;color:#2a50c8}
.gr-rail .gr-stop.gr-on .gr-pic{box-shadow:0 0 0 4px #2f5fe8,0 6px 16px rgba(40,60,140,.3)}
.gr-rail .gr-stop em{border-color:transparent;box-shadow:0 2px 6px rgba(40,60,140,.22)}
.gr-rail .gr-road{border-color:transparent}
.hub .pl-board{border-color:transparent;box-shadow:0 1px 3px rgba(22,32,61,.08),0 10px 28px rgba(40,60,140,.2)}
.hub .pl-top{background:#fff;color:var(--ink);border-bottom:1.5px solid #e3e8f6}`,
  encre: `
.gr-rail .gr-stop.gr-on b{background:var(--gr-sun);color:var(--gr-ink);border-color:var(--gr-ink)}
.gr-rail .gr-stop.gr-on .gr-pic{box-shadow:0 0 0 4px var(--gr-sun),0 0 0 7px var(--gr-ink),0 7px 0 7px var(--gr-ink)}
.gr-rail .gr-pic.gr-plain,.gr-rail .gr-tool{color:var(--gr-ink)}
.gr-rail .gr-road{border-color:var(--gr-ink)}`,
  verre: `
${PILLS}{border-radius:999px}
.hb-chip,.hb-bubble,.hb-panel,.hb-pane,.hb-card,.hb-mapcard,.hb-trail,.hb-slate,.hb-door,.hb-stt,.hb-find,.hb-sum-sign,.hb-gcard,.hb-q-bb,.hb-br-sheet,.hb-place .hb-plate,.hb-lvl .hb-lplate,.hb-isle .hb-iplate,.hb-legend,.hb-welcome-card{background:rgba(255,255,255,.74);${GLASS}}
.hb-btn:not(.hb-y),.hb-sb:not(.hb-y){background:rgba(255,255,255,.85);${GLASS}}
.hb-btn,.hb-sb,.hb-play{border-color:transparent}
.gr-rail{top:10px;bottom:10px;border-radius:0 30px 30px 0;background:rgba(255,255,255,.6);${GLASS};box-shadow:0 10px 30px rgba(40,60,140,.18);border:1.5px solid rgba(255,255,255,.92);border-left:0}
body:has(.hub) .gr-rail{background:rgba(255,255,255,.55)}body:has(.hub) .gr-rail::before{display:none}
.gr-rail .gr-pic,.gr-rail .gr-logo,.gr-rail .gr-tool{border-color:rgba(255,255,255,.95);box-shadow:0 3px 10px rgba(40,60,140,.18)}
.gr-rail .gr-stop b{border-color:transparent;background:transparent}
.gr-rail .gr-stop.gr-on b{background:transparent;color:#2a50c8}
.gr-rail .gr-stop.gr-on .gr-pic{box-shadow:0 0 0 4px #2f5fe8,0 6px 16px rgba(40,60,140,.3)}
.gr-rail .gr-stop em{border-color:rgba(255,255,255,.95);box-shadow:0 2px 6px rgba(40,60,140,.2)}
.gr-rail .gr-road{border-color:transparent;background:rgba(230,233,247,.8)}
.hub .pl-board{border-color:rgba(255,255,255,.92);background:rgba(255,255,255,.78);${GLASS};box-shadow:0 1px 3px rgba(22,32,61,.08),0 10px 28px rgba(40,60,140,.2)}
.hub .pl-top{background:rgba(255,255,255,.5);color:var(--ink);border-bottom:1.5px solid rgba(255,255,255,.9)}`,
};

/* ---------- write ---------- */
const sheets = SOURCES.map((f) => ({ f, rules: parse(readFileSync(new URL(f, WEB), 'utf8')) }));
const flat = (rules, media = null) => rules.flatMap((r) => (r.rules ? flat(r.rules, r.media) : [{ ...r, media }]));
for (const { rules } of sheets)
  for (const r of flat(rules)) {
    if (/:(hover|active)/.test(r.sel)) continue;
    const sh = r.decls.find((d) => d.startsWith('box-shadow'));
    const b = sh && splitShadows(sh.slice(sh.indexOf(':') + 1).trim()).map(blockOf).find(Boolean);
    if (b) restY.set(r.sel, b.y);
  }

let css = `/* GENERATED by scripts/brand/build-hub-themes.mjs — do not edit by hand. The dresses of the student's space; see that
   script for how a dress is computed, features/hub/hubThemes.js for how one is chosen. « jeu » (today's look) has no rule. */\n`;
let count = 0;
for (const theme of ['adouci', 'doux', 'encre', 'verre']) {
  css += `\n/* ===== ${theme} ===== */\n`;
  for (const { f, rules } of sheets) {
    const lines = [];
    for (const r of flat(rules)) {
      const d = dress(theme, r);
      if (!d.length) continue;
      count++;
      const rule = `${scope(theme, r.sel)}{${d.join(';')}}`;
      lines.push(r.media ? `${r.media}{${rule}}` : rule);
    }
    if (lines.length) css += `/* ${f} */\n${lines.join('\n')}\n`;
  }
  css += `/* by hand */\n${EXTRA[theme]
    .trim()
    .split('\n')
    .map((l) => l.replace(/^([^{]+)\{/, (_, s) => `${scope(theme, s)}{`))
    .join('\n')}\n`;
}
writeFileSync(OUT, css);
console.log('hubThemes.css:', count, 'computed rules,', css.length, 'characters');
