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
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';

const WEB = new URL('../../apps/web/src/', import.meta.url);
const OUT = new URL('features/hub/hubThemes.css', WEB);

/* The brand blue of a frame, under the name each page gives it: `--line` (the hub), or a page's own copy with a
   two-letter prefix — `--sk-` the skin, `--ml-` the lab, `--mg-` the games, `--gl-` the notebook. The
   same prefix names that page's ink and sun. */
const LINE = /var\(--([a-z]{2}-)?line(-d)?(?:, ?#[0-9a-f]+)?\)/i;
const inkOf = (prefix = '') => `var(--${prefix || ''}ink)`;
const sunOf = (prefix = '') => `var(--${prefix || ''}sun)`;

/* Every style file of the student's pages (owner, 2026-12-15: « the other pages also must be updated for each theme »):
   found, not listed, so a new page drawn in the brand blue gets its dress the next time this runs. Out: the lesson
   worlds and the riddles' puzzle drawings (their colours are the lesson's), and this script's own output. */
const SRC = fileURLToPath(WEB);
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const SOURCES = walk(SRC)
  .map((f) => relative(SRC, f).split('\\').join('/'))
  .filter((f) => f.endsWith('.css') && !f.startsWith('lessons/') && !f.includes('thinkingLab/player/scenes/') && f !== 'features/hub/hubThemes.css')
  .filter((f) => LINE.test(readFileSync(join(SRC, f), 'utf8')))
  .sort();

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
  const m = s.match(/^(-?[\d.]+)(?:px)? (-?[\d.]+)px 0 (var\(--[\w-]+(?:, ?#[0-9a-f]+)?\)|#[0-9a-f]+)$/i);
  return m && LINE.test(m[3]) ? { x: +m[1], y: +m[2], color: m[3], prefix: m[3].match(LINE)[1] } : null;
};

const round5 = (n) => Math.max(0.5, Math.round(n * 2) / 2);
const SOFT = {
  rest: '0 1px 3px rgba(22,32,61,.08),0 8px 22px rgba(40,60,140,.18)',
  up: '0 2px 5px rgba(22,32,61,.08),0 14px 30px rgba(40,60,140,.24)',
  down: '0 1px 2px rgba(22,32,61,.14),0 3px 8px rgba(40,60,140,.16)',
};
const softFor = (y, base) => (y <= 2 ? SOFT.down : base !== null && y > base ? SOFT.up : SOFT.rest);

/** The classes some OTHER rule paints in another background (a state, a variant): never frosted, or the frost, scoped
 * under the theme, would outweigh that rule. */
const colouredElsewhere = new Map();
const lastClass = (sel) => (sel.split(/[\s>+~]/).pop().match(/\.[\w-]+/) ?? [null])[0];
const recoloured = (sel) => topSplit(sel).some((s) => (colouredElsewhere.get(lastClass(s.trim())) ?? new Set()).size > (colouredElsewhere.get(lastClass(s.trim()))?.has(s.trim()) ? 1 : 0));
/** A selector list cut at its own commas, never at those inside `:is( … )` or `:not( … )`. */
function topSplit(sel) {
  const parts = [];
  let depth = 0;
  let cur = '';
  for (const ch of sel) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(cur);
      cur = '';
    } else cur += ch;
  }
  return [...parts, cur];
}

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
  let whiteBg = false;
  let rounded = false;
  let blueGradient = false;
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
    if (/^background(-color)?$/.test(prop) && /^(#fff(fff)?|white|var\(--(\w+-)?cream\)|rgba\(255, ?255, ?255, ?(0?\.[89]\d*|1)\))$/i.test(val)) whiteBg = true;
    if (prop === 'border-radius' && !/50%/.test(val)) rounded = true;
    if (/^background(-image)?$/.test(prop) && /gradient/.test(val) && (LINE.test(val) || /#3b6cf6|#2f5fe8|#3160e8/i.test(val))) blueGradient = true;
  }
  // a main key painted as a blue gradient under white text (« Continuer la leçon »): in « encre », sun yellow and ink
  if (theme === 'encre' && blueGradient && whiteText) out.push('background:var(--sun,#ffd25e)', 'color:var(--ink,#16203d)');
  if (!border && !shadow && fill === false) return out;

  const key = rule.sel.replace(/:(hover|active|focus-visible)[^ ,]*/g, '');
  const base = restY.get(key) ?? null;
  const piece = Boolean(shadow) || (border && border.width >= 4);

  if (theme === 'adouci') {
    if (border && border.width >= 3) out.push(`${border.prop}-width:${round5(border.width * 0.75)}px`.replace('border-width', 'border-width').replace(/^(border-(top|bottom|left|right))-width/, '$1-width'));
    if (shadow) out.push(`box-shadow:${shadow.parts.map((p, k) => (shadow.blocks[k] ? `${Math.round(shadow.blocks[k].x * 0.6)}px ${Math.max(1, Math.round(shadow.blocks[k].y * 0.65))}px 0 ${shadow.blocks[k].color}` : p)).join(',')}`);
  }
  if (theme === 'doux' || theme === 'verre') {
    // the hand-written dress of the hub's own pieces (PILLS, GLASS below), carried to every page: a key or a chip is a
    // pill; in « verre » a white piece is frosted glass
    const keyLike = KEYISH.test(rule.sel.split(/[\s>+~]/).pop());
    if (keyLike && rounded) out.push('border-radius:999px');
    // …but a surface one draws on (a plane, a stage, a chart) stays solid white
    // (never a key: a white key's blue or yellow variant is another rule, which the frost would outweigh)
    if (theme === 'verre' && whiteBg && !keyLike && !/stage|plane|canvas|chart|graph|board__|paper|btn|button|key|tab/i.test(rule.sel) && !recoloured(rule.sel)) out.push('background:rgba(255,255,255,.74)', GLASS);
    const colorProp = border && (border.prop === 'border-color' ? 'border-color' : `${border.prop}-color`);
    if (border && piece) out.push(theme === 'verre' ? `${colorProp}:rgba(255,255,255,.92)` : `${colorProp}:transparent`);
    // a thin frame (a chip, a row, a key, a box to tick): no blue line in the mockups B and D — on a blue fill it
    // vanishes, elsewhere it fades to a trace of blue, so an empty box or an open dot can still be seen
    else if (border) out.push(`${colorProp}:${fill !== false ? 'transparent' : 'rgba(59,108,246,.2)'}`);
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

/** The last part of a selector that names a key or a chip (`.mg-btn`, `.sa-ml-grapher__chip`, `.bb-pill`, `.hb-go`). */
const KEYISH = /[.](?:[\w]+[-_]+)*(btn|button|chip|pill|tag|go|play|enter|cta)(?![\w])/i;

/** `sel` under the theme: `body[data-hub-theme=x] .hb-…`, or the attribute added to a selector that starts on <body>. */
const scope = (theme, sel) =>
  topSplit(sel)
    .map((s) => s.trim())
    .map((s) => (s.startsWith('body') ? s.replace(/^body/, `body[data-hub-theme="${theme}"]`) : `body[data-hub-theme="${theme}"] ${s}`))
    .join(',');

/* ---------- what a computed dress cannot reach ---------- */
const PILLS = '.hb-btn,.hb-sb,.hb-chip,.hb-gcard .hb-go,.hb-grades button,.hb-tabs button,.hb-fch';
const GLASS = 'backdrop-filter:blur(14px) saturate(1.3);-webkit-backdrop-filter:blur(14px) saturate(1.3)';
/* What the four looks share beyond the dress (the owner's mockups 0,20, B, C, D): the board without posts or capitals.
   The student's bar and the six first pages wear the port (hub/port.css, founder, 2026-12-17): no look reaches them.
   One rule per line. */
const STRUCT = `
.hub .pl-post{display:none}
.hub .pl-top>svg{display:none}
.hub .pl-ttl,.hub .pl-kick{display:inline-block;text-transform:lowercase;letter-spacing:0}
.hub .pl-ttl::first-letter,.hub .pl-kick::first-letter{text-transform:uppercase}
.cj-root,.tlp,.sa-workspace-main>.sa-page{font-family:'Nunito','Ubuntu','Segoe UI',system-ui,sans-serif}`;
/* The lab's keys take their frame and shadow from two tokens (mathlab/gameLook.css § 1), never seen as a border. */
const LAB = {
  adouci: "[data-ml-look='game']{--ml-key-b:2px solid var(--ml-line);--ml-key-sh:0 2px 0 var(--ml-line-d)}",
  doux: "[data-ml-look='game']{--ml-key-b:2.5px solid transparent;--ml-key-sh:0 1px 3px rgba(22,32,61,.08),0 4px 12px rgba(40,60,140,.16)}",
  encre: "[data-ml-look='game']{--ml-key-b:2.5px solid var(--ml-ink);--ml-key-sh:0 3px 0 var(--ml-ink)}",
  verre: "[data-ml-look='game']{--ml-key-b:2.5px solid rgba(255,255,255,.92);--ml-key-sh:0 1px 3px rgba(22,32,61,.08),0 4px 12px rgba(40,60,140,.16)}",
};
/* The games' full-screen key writes the blue raw (components/student/gameSpace.css). */
const KEY = {
  adouci: '.gs-full,.gs-full:hover,.gs-full:active{border-width:2.5px;box-shadow:0 3px 0 #3b6cf6}',
  doux: '.gs-full,.gs-full:hover,.gs-full:active{border-color:transparent;box-shadow:0 1px 3px rgba(22,32,61,.08),0 6px 16px rgba(40,60,140,.2)}',
  encre: '.gs-full,.gs-full:hover,.gs-full:active{border-color:#16203d;box-shadow:0 4px 0 #16203d;color:#16203d}',
  verre: `.gs-full,.gs-full:hover,.gs-full:active{border-color:rgba(255,255,255,.92);background:rgba(255,255,255,.8);${'backdrop-filter:blur(14px) saturate(1.3)'};box-shadow:0 1px 3px rgba(22,32,61,.08),0 6px 16px rgba(40,60,140,.2)}`,
};
const EXTRA = {
  adouci: `${STRUCT}
.hub .pl-board{border-width:2.5px;border-color:var(--line);box-shadow:0 5px 0 var(--line)}`,
  doux: `${STRUCT}
${PILLS}{border-radius:999px}
.hb-btn,.hb-sb{border-color:transparent}
.hub .pl-board{border-color:transparent;box-shadow:0 1px 3px rgba(22,32,61,.08),0 10px 28px rgba(40,60,140,.2)}
.hub .pl-top{background:#fff;color:var(--ink);border-bottom:1.5px solid #e3e8f6}`,
  encre: `${STRUCT}`,
  verre: `${STRUCT}
${PILLS}{border-radius:999px}
.hb-chip,.hb-bubble,.hb-panel,.hb-pane,.hb-card,.hb-stt,.hb-gcard,.hb-br-sheet,.hb-isle .hb-iplate{background:rgba(255,255,255,.74);${GLASS}}
.hb-btn:not(.hb-y),.hb-sb:not(.hb-y){background:rgba(255,255,255,.85);${GLASS}}
.hb-btn,.hb-sb{border-color:transparent}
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
// every selector that paints a background, by the class it ends on
for (const { rules } of sheets)
  for (const r of flat(rules)) {
    if (!r.decls.some((d) => /^background(-color)?\s*:/.test(d))) continue;
    for (const s of topSplit(r.sel)) {
      const c = lastClass(s.trim());
      if (!c) continue;
      if (!colouredElsewhere.has(c)) colouredElsewhere.set(c, new Set());
      colouredElsewhere.get(c).add(s.trim());
    }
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
  css += `/* by hand */\n${[LAB[theme], KEY[theme], EXTRA[theme]]
    .join('\n')
    .trim()
    .split('\n')
    .map((l) => l.replace(/(^|\})([^{}]+)\{/g, (_, end, s) => `${end}${scope(theme, s)}{`))
    .join('\n')}\n`;
}
// the four looks are set in Nunito, the mockups' type, which the pages already name first: it is LOADED only while one
// of them is worn (hubThemeId.js › wearLook), so « jeu » keeps the type it always had (Nunito never loaded, the stack
// falls to Ubuntu or Segoe UI)
writeFileSync(OUT, css);
console.log('hubThemes.css:', count, 'computed rules,', css.length, 'characters');
