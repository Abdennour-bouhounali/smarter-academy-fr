// What the game-world walks SHARE (owed by the project since 2026-11-17; the older walks keep their own copies).
// A walk: `const w = createWalk('name')` → w.student(...) gives a page signed in with a mocked API, w.shot(page, name, opts)
// checks the screen THEN takes the screenshot, w.expect / w.check assert, w.finish() prints the count and closes.
//
//   E2E_SIZE=WxH (default 1366x768)   E2E_TOUCH=1 (a phone: touch, coarse pointer — with 800x370, held sideways)
//   E2E_BASE (default http://localhost:5173)   argv[2] = the directory of the screenshots
//
// The checks run at EVERY screenshot (each prints `ok` or `FAIL`; a FAIL does not stop the walk, it marks it failed):
//   noScroll    nothing of the game can scroll, no fitted box cuts its content, no panel leaves the screen, the page itself
//               is not taller or wider than the window (a box that marks itself `data-di-fit-scroll` — a phone held
//               sideways, GAME_WORLD.md « On a phone » rule 3 — or `data-di-slides` may slide inside itself);
//   cut         no text of the game is cut by the edge of the window (except inside a box that slides on a phone);
//   rawLatex    no `$` and no backslash command readable on screen outside a drawn formula (`.katex`);
//   formulas    every drawn formula reads left to right (KaTeX's atoms in order) and keeps ONE line — a formula laid in
//               rows by its author (`\begin{array}`) is checked row by row;
//   fontFloor   no visible text under 12 px (computed size × every CSS zoom above it; an SVG text × its drawing's scale ON
//               SCREEN, since 2026-11-24), at EVERY size, for every walk — a
//               drawn formula is measured at its own size (the `.katex` box: its exponents and indices are KaTeX's), nothing
//               else is exempt (the knowledge map included, since 2026-11-19);
//   wayOut      a way out (the selectors given) is on screen and nothing covers it; `sound: true` asks the sound button too;
//   foreign     no word of ANOTHER lesson (`FOREIGN`), no « point d’apprentissage » (the word is « savoir-faire »), money
//               only in euros (no « DA », no dinar, no « USD »), and no Arabic letter: the interface is French;
//   chip        the paper mode's floating chip covers no control or counter of the world's top bar (2026-11-23);
//   thousands   no visible number of four digits or more without its thousands grouped (« 1400 » for « 1 400 ») — a year
//               after its word and a machine's text (`code`, `pre`, `\texttt`, `[data-machine-text]`) excepted (2026-11-23).
//
// createWalk(name, { foreign, foreignNumbers, fontFloor }) — per walk: more words and numbers of other lessons than the
// pilot's (a later lesson adds the lessons before it). The 12 px floor is ON by default (GAME_WORLD.md « 12 px floor »);
// `fontFloor: false` switches it off and must say why in a comment where it is written. The threshold is 12 px, less only
// the 0.05 px of rounding a zoom leaves (`px < 11.95`). Walks with their OWN `shot` call `tinyText(page)` for the same rule.
import { chromium } from 'playwright';
import { GL_ARGS } from './gpu.mjs';
import { foreignToAll, WORLD_LESSONS } from './lessonWords.mjs';
import { createTwin } from './twin.mjs';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';

export const BASE = process.env.E2E_BASE || 'http://localhost:5173';
export const SIZE = (process.env.E2E_SIZE || '1366x768').split('x').map(Number);
export const TOUCH = process.env.E2E_TOUCH === '1';
/** A phone held sideways: touch, and at most 500 px high (engine/phoneScreen.js › SHORT_SCREEN). */
export const PHONE = TOUCH && SIZE[1] <= 500;
export const SIZE_NAME = `${SIZE[0]}x${SIZE[1]}${TOUCH ? '-touch' : ''}`;
/** A lesson's page: `grade` is the year of the lesson (3e by default; a lesson of another grade passes its own). */
export const lessonUrl = (unit, id, grade = '3e') => `${BASE}/courses/college/${grade}/${unit}/${id}`;
const PILOT = 'qasim-adad-tabii';

/**
 * The words of the PILOT lesson `qasim-adad-tabii` (its rules, its real-world worlds, its levels, its islands, its store):
 * none may be read inside another lesson (GAME_WORLD.md § 2ter-0 rule 2). Read from the lessons' data (lib/lessonWords.mjs):
 * every name that is foreign to ALL the other lessons of the world, since every walk that is not the pilot's checks it.
 * Its store's numbers (756, 32 / 36, 1850) are checked by number on the screens that show no generated number (`numbers`
 * option of `shot`).
 */
export const FOREIGN = foreignToAll(WORLD_LESSONS.filter((id) => id !== PILOT));
export const FOREIGN_NUMBERS = [756, 1850];

/** The 12 px floor, less the 0.05 px of rounding a CSS zoom leaves (GAME_WORLD.md « 12 px floor »). */
export const FLOOR_PX = 11.95;

/**
 * The visible texts under 12 px on the page (computed size × every CSS zoom above it, an SVG text × its drawing's scale on
 * screen; a drawn formula at the size of its
 * `.katex` box) — the rule of `shot`, for the walks that keep their own screenshot function. Returns « tag.class 11.2px « text » ».
 */
export const tinyText = (page) =>
  page.evaluate((FLOOR) => {
    const tiny = [];
    // a text UNDER a layer that fills the window (a lab or a world opened over a page: fixed, the whole window) is not seen:
    // the point at its middle belongs to that layer. Measured there, the page below was reported (« Mes outils » of a lesson's
    // home, under the lab opened from it). A layer that lets the pointer through is not hit, so the text stays checked.
    const coverOf = (el) => {
      for (let x = el; x && x !== document.body; x = x.parentElement) {
        if (getComputedStyle(x).position !== 'fixed') continue;
        const b = x.getBoundingClientRect();
        if (b.left <= 1 && b.top <= 1 && b.right >= window.innerWidth - 1 && b.bottom >= window.innerHeight - 1) return x;
      }
      return null;
    };
    const underLayer = (p, r) => {
      const hit = document.elementFromPoint(Math.min(window.innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(window.innerHeight - 1, Math.max(0, r.top + r.height / 2)));
      if (!hit || hit === p || p.contains(hit) || hit.contains(p)) return false;
      const c = coverOf(hit);
      return Boolean(c && !c.contains(p));
    };
    const zoomOf = (el) => {
      let z = 1;
      for (let x = el; x && x.nodeType === 1; x = x.parentElement) z *= parseFloat(getComputedStyle(x).zoom) || 1;
      return z;
    };
    // An SVG text is drawn at its font size × the scale of its drawing (the viewBox stretched to the box, every transform)
    // × the zooms: it is measured ON SCREEN, its box in user units against its box in pixels. The zooms alone were the
    // rule until 2026-11-24 — a figure drawn wider than its viewBox (the sitting's floored figures) read 6.9 px for a
    // label of 12, and a drawing shrunk inside its box passed at a size it never has (3 px letters in a thumbnail).
    const scaleOf = (el) => {
      if (el instanceof SVGGraphicsElement && el.ownerSVGElement) {
        const bb = el.getBBox();
        const rr = el.getBoundingClientRect();
        if (bb.width > 0 && bb.height > 0) return Math.min(rr.width / bb.width, rr.height / bb.height);
      }
      return zoomOf(el);
    };
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let t = w.nextNode(); t; t = w.nextNode()) {
      const p = t.parentElement;
      if (!p || !t.nodeValue.trim() || p.closest('script, style, noscript, .katex-mathml, title')) continue;
      if (!p.getClientRects().length) continue;
      const cs = getComputedStyle(p);
      if (cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      const r = p.getBoundingClientRect();
      if (r.width <= 1 || r.height <= 1 || r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) continue;
      const el = p.closest('.katex') ?? p;
      const px = parseFloat(getComputedStyle(el).fontSize) * scaleOf(el);
      if (px < FLOOR && !underLayer(p, r)) tiny.push(`${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className).split(' ')[0]} ${px.toFixed(1)}px « ${t.nodeValue.trim().slice(0, 24)} »`);
    }
    return [...new Set(tiny)];
  }, FLOOR_PX);

const LAUNCH = GL_ARGS; // the GPU when the machine has one, software otherwise (lib/gpu.mjs)

/** `pilot: true` — a walk OF the pilot lesson: its own words and numbers (`FOREIGN`, `FOREIGN_NUMBERS`) are not foreign there. */
export function createWalk(name, { foreign = [], foreignNumbers = [], fontFloor = true, pilot = false, textRules = [] } = {}) {
  const baseWords = pilot ? [] : FOREIGN;
  const baseNumbers = pilot ? [] : FOREIGN_NUMBERS;
  const out = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : `${tmpdir()}/${name}`;
  mkdirSync(out, { recursive: true });
  const t0 = Date.now();
  let oks = 0;
  const fails = [];
  const errors = [];
  /** console.error of the app (a React warning — « Maximum update depth exceeded » — is one): counted at the end. */
  const consoleErrors = [];
  let n = 0;
  let browser = null;
  const shrunk = new Map();

  /** A HARD expectation: the walk cannot go on without it. */
  const expect = (cond, msg) => {
    if (!cond) {
      console.log('FAIL', msg);
      fails.push(msg);
      process.exitCode = 1;
      throw new Error(msg);
    }
    oks += 1;
    console.log('ok  ', msg);
  };
  /** A SOFT check: printed `FAIL` and counted, but the walk goes on to see the next screens. */
  const check = (cond, msg) => {
    if (!cond) {
      console.log('FAIL', msg);
      fails.push(msg);
      process.exitCode = 1;
      return false;
    }
    oks += 1;
    console.log('ok  ', msg);
    return true;
  };

  // E2E_RESUME=1: every screenshot inside a stage of a flat world is also opened in a second browser (lib/twin.mjs)
  const signedAs = new Map();
  const still = `${BASE}/brand/mark-color.svg`;
  const twin =
    process.env.E2E_RESUME === '1'
      ? createTwin({ check: (ok, msg) => check(ok, msg), open: async (page) => ({ ...(await student({ ...signedAs.get(page), seed: {}, url: still })), still }) })
      : null;

  async function launch() {
    browser = await chromium.launch({ args: LAUNCH });
    return browser;
  }

  /**
   * A student session on a lesson page. `seed` = localStorage entries (already prefixed) written before the app starts;
   * every `/api/` call is answered by a mock (`auth/me` → the student) and RECORDED in `window.__api`; the bodies posted to
   * `/game-evidence` are kept in `window.__posts`. « L’échauffement » (the launch kit) of `lessonId` is seeded as played.
   * `grade`: the student's year (3e by default; a walk of a lesson of another grade passes its own). `role`: 'teacher' or
   * 'admin' signs that viewer in instead (`teacher(...)` below) — he reads lessons freely (`learningViewer.freeNavigation`).
   */
  async function student(who0) {
    const { uid, lessonId, url, seed = {}, grade = '3e', role = 'student' } = who0;
    if (!browser) await launch();
    const ctx = await browser.newContext({
      viewport: { width: SIZE[0], height: SIZE[1] },
      deviceScaleFactor: 1,
      ...(TOUCH ? { hasTouch: true, isMobile: true } : {}),
    });
    await ctx.addInitScript(
      ([id, lesson, entries, year, who]) => {
        window.__paperFast = true; // the paper gate's few seconds of « pick up your pen » are skipped by the walk
        window.__forgeFast = true;
        try {
          localStorage.setItem('token', 'qa-fake-token');
          const k = `u_${id}_smarter_launch_kit`;
          if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ lessons: { [lesson]: { tries: 1 } } }));
          for (const [key, v] of Object.entries(entries)) if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(v));
        } catch {
          /* noop */
        }
        const user = { id, name: 'Lucas Martin', firstName: 'Lucas', lastName: 'Martin', role: who, roles: [who], email: 'eleve@example.test', email_verified_at: '2026-09-01T00:00:00Z', emailVerified: true, nameComplete: true, level: year, grade: year };
        const real = window.fetch.bind(window);
        window.fetch = async (input, init) => {
          const url = typeof input === 'string' ? input : input.url;
          if (url.includes('/api/')) {
            const method = (init?.method || (typeof input === 'string' ? 'GET' : input.method) || 'GET').toUpperCase();
            let body = null;
            try {
              body = init?.body ? JSON.parse(init.body) : null;
            } catch {
              body = init?.body ?? null;
            }
            (window.__api ??= []).push({ method, url, body });
            if (url.includes('/game-evidence')) (window.__posts ??= []).push({ url, body });
            const res = url.includes('/auth/me') ? { success: true, user } : { success: true, data: [] };
            return new Response(JSON.stringify(res), { status: 200, headers: { 'Content-Type': 'application/json' } });
          }
          return real(input, init);
        };
      },
      [uid, lessonId, seed, grade, role],
    );
    const page = await ctx.newPage();
    signedAs.set(page, who0);
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.log('pageerror', e.message);
    });
    page.on('console', (m) => {
      if (m.type() === 'error' && !/favicon|fonts|ERR_|Failed to load resource/.test(m.text())) {
        console.log('console.error', m.text().slice(0, 300));
        consoleErrors.push(m.text().slice(0, 160));
      }
    });
    // The DOM, then the app's own sign that it started (index.html's boot spinner replaced by React), then a quiet
    // network AT BEST: « networkidle » alone waited on every dev module and could time out the whole walk (a load flake).
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !document.querySelector('#root .root-spinner'), null, { timeout: 60000 });
    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
    return { page, ctx };
  }

  /** Fast-forwards the world by `sec` seconds of GAME time (the same dev hook the pilot's walks use: time, never an answer). */
  const ff = (page, sec) =>
    page.evaluate(async (s) => {
      const g = window.__world;
      // no world: the page reloaded under the walk (a hot reload — source edited while a walk runs) or left the world
      if (!g) throw new Error('ff: window.__world is gone — the page reloaded (a source edit during a walk?)');
      for (let t = 0; t < s; t += 0.04) {
        g.step(0.04);
        await null;
        await null;
      }
    }, sec);

  // ───────────────────────────── the checks of every screen ─────────────────────────────
  async function noScroll(page) {
    const measure = () =>
      page.evaluate(() => {
        const bad = [];
        const small = [];
        const name = (el) => `${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className).split(' ').slice(0, 2).join('.')}`;
        for (const el of document.querySelectorAll('.di-root *')) {
          const cs = getComputedStyle(el);
          if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 2 && !el.closest('[data-di-fit-scroll]')) bad.push(`scrolls: ${name(el)}`);
          if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 2 && !el.closest('[data-di-slides]')) bad.push(`scrolls sideways: ${name(el)}`);
          // a box whose overflow is hidden, scrolled sideways by the focus of a box beyond its edge: the start of its
          // content is lost (the pyramids' mission card, 2026-11-24 — its lines wider than their column)
          if (el.scrollLeft > 1 && !/^(INPUT|TEXTAREA)$/.test(el.tagName) && !el.closest('[data-di-slides]')) bad.push(`cut sideways (scrolled ${Math.round(el.scrollLeft)} px): ${name(el)}`);
        }
        for (const box of document.querySelectorAll('[data-di-fitbox]')) {
          const o = box.getBoundingClientRect();
          const i = box.firstElementChild.getBoundingClientRect();
          if (o.height > 0 && i.height > o.height + 3 && !box.hasAttribute('data-di-fit-scroll')) bad.push(`cut: ${name(box.parentElement)} (${Math.round(i.height)} in ${Math.round(o.height)}, scale ${box.dataset.diFitz})`);
          if (o.width > 0 && i.width > o.width + 3 && !box.hasAttribute('data-di-fit-scroll')) bad.push(`cut sideways: ${name(box.parentElement)} (${Math.round(i.width)} in ${Math.round(o.width)}, scale ${box.dataset.diFitz})`);
          if (Number(box.dataset.diFitz) < 0.8 && o.height > 0) small.push(`${name(box.parentElement)} ×${box.dataset.diFitz}`);
        }
        for (const sel of ['.di-card', '.di-step', '.di-page__fit', '.di-jcard', '.di-kpanel', '.xs-head', '.xs-paper', '.xs-sheet', '.xs-foot', '.di-trainer']) {
          for (const el of document.querySelectorAll(sel)) {
            const r = el.getBoundingClientRect();
            if (r.height > 0 && (r.top < -2 || r.bottom > window.innerHeight + 2 || r.left < -2 || r.right > window.innerWidth + 2)) bad.push(`leaves the screen: ${sel} (${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)} of ${window.innerWidth}×${window.innerHeight})`);
          }
        }
        // Zéro's card: a formula never wraps (KaTeX), so one wider than the card's text column pushes the sentence and
        // the voice keys out of the card (founder, 2026-12-11, « Le cadre extensible »): cut the chain at each « = »
        for (const p of document.querySelectorAll('p')) {
          if (![...p.attributes].some((a) => /^data-[a-z0-9]+-say-text$/.test(a.name))) continue;
          const card = p.parentElement.getBoundingClientRect();
          if (card.width === 0) continue;
          const keys = [...p.parentElement.children].find((c) => /-say__voice$/.test(String(c.className)))?.getBoundingClientRect();
          const edge = keys?.width > 0 ? keys.left : card.right - 14;
          for (const k of p.querySelectorAll('.katex')) {
            const r = k.getBoundingClientRect();
            if (r.width > 0 && r.right > edge + 2) bad.push(`a formula is wider than Zéro's card (${Math.round(r.right - edge)} px): « ${k.querySelector('annotation')?.textContent ?? ''} »`);
          }
        }
        if (document.documentElement.scrollHeight > window.innerHeight + 1 || document.documentElement.scrollWidth > window.innerWidth + 1) bad.push(`the page itself scrolls (${document.documentElement.scrollWidth}×${document.documentElement.scrollHeight})`);
        return { bad: [...new Set(bad)], small };
      });
    let res = await measure();
    // a Fit box settles in a few frames (the world behind it is drawn by a software renderer): a cut that is only a fit in
    // progress gets a moment — a real cut stays
    for (let i = 0; i < 5 && res.bad.length && res.bad.every((b) => b.startsWith('cut:')); i += 1) {
      await page.waitForTimeout(300);
      res = await measure();
    }
    return res;
  }

  /** Visible text: no `$`, no `\command` outside a drawn formula; and every word of another lesson. */
  const readScreen = (page, numbers) =>
    page.evaluate(
      ([foreign, foreignNumbers, checkNumbers, FLOOR_PX]) => {
        const raw = [];
        const tiny = [];
        const words = [];
        const cut = [];
        const ungrouped = [];
        let prevText = '';
        let text = '';
        const zoomOf = (el) => {
          let z = 1;
          for (let x = el; x && x.nodeType === 1; x = x.parentElement) z *= parseFloat(getComputedStyle(x).zoom) || 1;
          return z;
        };
        // an SVG text measured on screen (tinyText › scaleOf: its viewBox's scale and every transform, not the zooms alone)
        const scaleOf = (el) => {
          if (el instanceof SVGGraphicsElement && el.ownerSVGElement) {
            const bb = el.getBBox();
            const rr = el.getBoundingClientRect();
            if (bb.width > 0 && bb.height > 0) return Math.min(rr.width / bb.width, rr.height / bb.height);
          }
          return zoomOf(el);
        };
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let t = w.nextNode(); t; t = w.nextNode()) {
          const p = t.parentElement;
          const v = t.nodeValue;
          if (!p || !v.trim() || p.closest('script, style, noscript, .katex-mathml, title')) continue;
          const rects = p.getClientRects();
          if (!rects.length) continue;
          const cs = getComputedStyle(p);
          if (cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
          const r = p.getBoundingClientRect();
          if (r.width <= 1 || r.height <= 1) continue;
          // a text the window cuts (a page taller than the screen whose overflow is hidden: nothing scrolls, the end is lost)
          {
            // the glyphs themselves (a Range), not the box around them: a link's padding may pass the edge, its words may not
            const range = document.createRange();
            range.selectNodeContents(t);
            const g = range.getBoundingClientRect();
            if (g.width > 0 && (g.bottom > window.innerHeight + 2 || g.top < -2 || g.right > window.innerWidth + 2 || g.left < -2) && p.closest('.di-root') && !p.closest('[data-di-fit-scroll], [data-di-slides], canvas')) cut.push(`« ${v.trim().slice(0, 28)} » (${Math.round(g.left)},${Math.round(g.top)} → ${Math.round(g.right)},${Math.round(g.bottom)})`);
          }
          if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) continue;
          text += ` ${v}`;
          if (!p.closest('.katex') && /\$|\\[a-zA-Z]{2,}/.test(v)) raw.push(v.trim().slice(0, 70));
          // a whole number of four digits or more is grouped by thousands (« 1 400 », KaTeX « 1\,400 »): a run of four
          // digits is a number written without its space — except a year after its word (« brevet 2024 », « en 2026 »)
          // and what is typed into a machine (`code`, `pre`, KaTeX's `\texttt`: a spreadsheet's cell, a program's line);
          // a decimal's digits after a comma drawn in its own node (KaTeX's `{,}`) are not a thousand
          if (!p.closest('code, pre, .texttt, [data-machine-text], [data-raw-digits]')) {
            for (const m of v.matchAll(/(?<![\d.,])\d{4,}(?!\d)/g)) {
              const before = (v.slice(0, m.index) || prevText).trimEnd();
              const year = m[0].length === 4 && +m[0] >= 1900 && +m[0] <= 2099 && /(brevet|en|année|session|depuis|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)$/i.test(before);
              if (!year && !(m.index === 0 && /[.,]$/.test(prevText))) ungrouped.push(`« ${v.trim().slice(0, 40)} »`);
            }
          }
          prevText = v;
          {
            // a formula is read at its own size (its exponents and indices are smaller by KaTeX's design)
            const el = p.closest('.katex') ?? p;
            const px = parseFloat(getComputedStyle(el).fontSize) * scaleOf(el);
            if (px < FLOOR_PX) tiny.push(`${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className).split(' ')[0]} ${px.toFixed(1)}px « ${v.trim().slice(0, 24)} »`);
          }
        }
        // a formula reads left to right: the atoms KaTeX writes in order must stand left to right on screen (a formula laid
        // into a right-to-left line without isolation shows « 72 = 8 × 9 » for « 9 × 8 = 72 »)
        const mirrored = [];
        for (const k of document.querySelectorAll('.katex-html')) {
          const r0 = k.getBoundingClientRect();
          if (r0.width < 2 || r0.bottom < 0 || r0.top > window.innerHeight) continue;
          // The NOTE of a brace (`\underbrace{…}_{\text{d’abord}}`) is not a line: KaTeX lays it in an outer `.munder`/`.mover`
          // around the braced body's own, and for an underbrace writes it BEFORE that body (its vlist lists the bottom first),
          // so it always stands below the atom before it (measured 2026-12-03, share-atelier « Priorités »). Its atoms are left out.
          const isNote = (a) => {
            const m = a.closest('.munder, .mover');
            return Boolean(m && k.contains(m) && [...m.querySelectorAll('.munder, .mover')].some((inner) => !inner.contains(a)));
          };
          const leaves = [...k.querySelectorAll('.mord, .mrel, .mbin, .mpunct')].filter((a) => !a.querySelector('.mord, .mrel, .mbin, .mpunct') && !isNote(a));
          // A formula laid in ROWS by its author (`\begin{array}` … `\\`, KaTeX's `.mtable`: a memo rule written as two
          // sentences, one under the other) is not a formula broken by the width: each row (the cell of a column) is checked
          // as one line of its own. Anything else is ONE group: the whole formula on one line.
          const rowOf = (a) => { for (let x = a; x && x !== k; x = x.parentElement) if (x.parentElement?.classList.contains('vlist') && x.parentElement.closest('.mtable') && k.contains(x.parentElement.closest('.mtable'))) return x; return k; };
          const groups = new Map();
          for (const a of leaves) { const r = a.getBoundingClientRect(); if (r.width <= 0) continue; const g = rowOf(a); if (!groups.has(g)) groups.set(g, []); groups.get(g).push({ r, word: Boolean(a.closest('.text')), sup: Boolean(a.closest('.msupsub')) }); }
          const label = (k.parentElement.querySelector('annotation')?.textContent ?? k.textContent).slice(0, 40);
          for (const group of groups.values()) {
            const atoms = group.map((x) => x.r);
            if (atoms.length < 3) continue;
            // a formula never breaks across two lines: no atom starts below the bottom of the one before it
            // (an exponent raised over a tall bracket ends above the atom after it by design — « \sqrt{\left(\dfrac{4}{7}\right)^2} = »,
            // measured 2026-11-21: the « 2 » ends 3 px above the « = »: what follows an exponent is not a new line)
            if (atoms.some((r, i) => i > 0 && r.top >= atoms[i - 1].bottom - 1 && !group[i - 1].sup)) mirrored.push(`broken across two lines: ${label}`);
            // its atoms in order stand left to right — checked on the mathematical atoms only (a word written by `\text{…}`
            // is a sentence inside the formula, not one of its atoms)
            const math = group.filter((x) => !x.word).map((x) => x.r);
            if (math.length < 3) continue;
            // the atoms of one line (a wrapped formula is a different defect)
            const line = math.filter((r) => Math.abs(r.top - math[0].top) < r.height);
            let back = 0;
            for (let i = 1; i < line.length; i += 1) if (line[i].left < line[i - 1].left - 1) back += 1;
            if (back > line.length / 2) mirrored.push(label);
          }
        }
        for (const f of foreign) if (text.includes(f)) words.push(f);
        // a number grouped by thousands (« 2 121 », U+202F / U+2009 / U+00A0 before three digits) is ONE number: its tail
        // group is not read as a number of its own (lesson 4's mission window, 2026-11-26)
        const joined = text.replace(/(\d)[\u202f\u2009\u00a0](?=\d{3}(?!\d))/g, '$1');
        if (checkNumbers) for (const k of foreignNumbers) if (new RegExp(`(^|[^0-9])${k}([^0-9]|$)`).test(joined)) words.push(String(k));
        // the word of the vocabulary is « savoir-faire » (FRENCH_LANGUAGE_CONTRACT.md §3), never « point d’apprentissage »
        const learningPoint = /points? d[’']apprentissage/i.test(text);
        // money is in euros: « DA » glued to a number (« 900DA ») is a dinar too — no Latin letter on either side (a segment DA
        // in a formula is drawn letter by letter, one text node each); the Arabic sign of the dinar is matched by its code points
        const money = /(?<![A-Za-z])DA(?![A-Za-z])|\bUSD\b|\u062F\.?\u062C/.test(text) || /\bdinars?\b/i.test(text);
        // the interface is French: no Arabic letter anywhere on screen (the code points, never the letters themselves)
        const arabic = (text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFC]+/) ?? [null])[0];
        return { raw: [...new Set(raw)], tiny: [...new Set(tiny)], words, learningPoint, money, arabic, mirrored: [...new Set(mirrored)], cut: [...new Set(cut)], ungrouped: [...new Set(ungrouped)], bidi: /[\u200e\u200f\u202a-\u202e\u2066-\u2069]/.test(text), text };
      },
      [[...baseWords, ...foreign], [...baseNumbers, ...foreignNumbers], numbers, FLOOR_PX],
    );

  /** Is one of these selectors on screen, inside the window, and the element a tap at its centre reaches? */
  const reachable = (page, selectors) =>
    page.evaluate((sels) => {
      for (const sel of sels) {
        for (const el of document.querySelectorAll(sel)) {
          const r = el.getBoundingClientRect();
          if (r.width < 2 || r.height < 2 || r.left < -1 || r.top < -1 || r.right > window.innerWidth + 1 || r.bottom > window.innerHeight + 1) continue;
          const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          if (top && (el === top || el.contains(top))) return sel;
        }
      }
      return null;
    }, selectors);

  /**
   * Checks the screen, then takes its screenshot (the visible screen only: a full-page capture switches the phone rules off).
   * opts: exit — selectors of the way out (one must be reachable); sound — the sound button must be reachable too (true: the
   *       world's `[data-di-sound]`; or the selectors of a screen's own button);
   *       numbers — the pilot's store numbers may not be read (screens with no generated number);
   *       allow — { words, numbers } of another lesson that THIS screen may show because it shows the lesson's exercise
   *       bank as it is (lib/bankSheet.mjs › bankWrites) — passed on the sheet screens only, never on the others.
   */
  async function shot(page, label, { exit = null, sound = false, numbers = false, allow = null } = {}) {
    await page.waitForTimeout(300);
    // a teacher's preview saves nothing: nothing to come back to
    if ((signedAs.get(page)?.role ?? 'student') === 'student') await twin?.(page, label);
    const where = `${label} @ ${SIZE_NAME}`;
    const s = await noScroll(page);
    for (const x of s.small) shrunk.set(x, label);
    check(s.bad.length === 0, `${where}: nothing scrolls, nothing is cut, nothing leaves the screen${s.bad.length ? ' — ' + s.bad.join(' | ') : ''}`);
    const t = await readScreen(page, numbers);
    check(t.cut.length === 0, `${where}: no text is cut by the edge of the window${t.cut.length ? ' — ' + t.cut.slice(0, 5).join(' | ') + (t.cut.length > 5 ? ` (+${t.cut.length - 5})` : '') : ''}`);
    check(t.raw.length === 0, `${where}: no raw formula on screen${t.raw.length ? ' — ' + t.raw.map((x) => `« ${x} »`).join(' | ') : ''}`);
    check(t.mirrored.length === 0, `${where}: every formula reads left to right, on one line${t.mirrored.length ? ' — ' + t.mirrored.map((x) => `« ${x} »`).join(' | ') : ''}`);
    const allowed = new Set([...(allow?.words ?? []), ...(allow?.numbers ?? []).map(String)]);
    const words = t.words.filter((x) => !allowed.has(x));
    check(words.length === 0, `${where}: nothing of another lesson on screen${words.length ? ' — ' + words.join(', ') : ''}${allowed.size && t.words.length > words.length ? ` (the bank's own text here: ${t.words.filter((x) => allowed.has(x)).join(', ')})` : ''}`);
    check(!t.learningPoint && !t.money, `${where}: « savoir-faire », never « point d’apprentissage »; money in euros only`);
    check(!t.arabic, `${where}: the screen is French, no Arabic letter${t.arabic ? ` — « ${t.arabic.slice(0, 30)} »` : ''}`);
    // ONE direction: no invisible bidi control in the text (utils/bidi.js, an Algerian leftover, left on 2026-11-23)
    check(!t.bidi, `${where}: no bidi control (U+2066–U+2069, LRM, RLM) in the text — one direction`);
    check(t.ungrouped.length === 0, `${where}: every number of four digits or more is grouped by thousands (« 1 400 »)${t.ungrouped.length ? ' — ' + t.ungrouped.slice(0, 4).join(' | ') : ''}`);
    // the words a WORLD forbids on every one of its screens (`textRules`: [{ re, what }], given by a world's walk — e.g. the
    // nouns of another world; none for the islands' walks)
    // (a rule may read the page itself: `on(page)` → what breaks it, or null — e.g. a text node « p/q »)
    for (const rule of textRules) {
      const m = rule.on ? await rule.on(page) : t.text.match(rule.re);
      check(!m, `${where}: ${rule.what}${m ? ` — « ${m[0].trim()} »` : ''}`);
    }
    // a sign floating over the world (the paper mode's chip) never covers a control or a counter of the top bar
    const covered = await page.evaluate(() => {
      const chip = document.querySelector('[data-di-paper].di-pchip--float');
      if (!chip) return [];
      const c = chip.getBoundingClientRect();
      return [...document.querySelectorAll('.di-top > .di-top__side > *')]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 1 && c.left < r.right && r.left < c.right && c.top < r.bottom && r.top < c.bottom;
        })
        .map((el) => (el.textContent.trim() || el.getAttribute('aria-label') || el.className).slice(0, 20));
    });
    check(covered.length === 0, `${where}: the paper mode's chip covers nothing of the top bar${covered.length ? ' — ' + covered.join(' | ') : ''}`);
    // A WRITTEN LINE (the flat worlds' `written` / `brevet` rounds, slabYard/engine/panels.js › fields — owner's report,
    // 2026-12-03): it stays inside its card, and no word is glued to a formula — a space of the text must be SEEN
    // (« 25est », « parp » came from a layout that ate the spaces the text had), and no letter touches a formula.
    const lines = await page.evaluate(() => {
      const out = { outside: [], glued: [] };
      for (const ex of document.querySelectorAll('.expr')) {
        if (!ex.offsetParent) continue;
        const card = ex.closest('.panel') ?? ex.parentElement;
        const c = card.getBoundingClientRect();
        for (const el of [ex, ...ex.children]) {
          const r = el.getBoundingClientRect();
          if (r.width && (r.left < c.left - 1 || r.right > c.right + 1))
            out.outside.push(`${(el.textContent || el.tagName).trim().slice(0, 30)} (${Math.round(r.left)}–${Math.round(r.right)} in ${Math.round(c.left)}–${Math.round(c.right)})`);
        }
        const fs = parseFloat(getComputedStyle(ex).fontSize);
        for (const m of ex.querySelectorAll('.sy-m, .katex')) {
          if (m.parentElement.closest('.sy-m, .katex') !== null && m.classList.contains('katex')) continue;
          const mr = m.getBoundingClientRect();
          const near = (node, last) => {
            if (!node || node.nodeType !== 3 || !node.data.length) return;
            const s = node.data;
            const i = last ? s.trimEnd().length - 1 : s.length - s.trimStart().length;
            if (i < 0 || i >= s.length) return;
            const spaced = last ? /\s$/.test(s) : /^\s/.test(s);
            const ch = s[i];
            if (!spaced) {
              if (/[A-Za-zÀ-ÿ0-9]/.test(ch)) out.glued.push(last ? `${s.slice(-12)}|math` : `math|${s.slice(0, 12)}`);
              return;
            }
            const rg = document.createRange();
            rg.setStart(node, i);
            rg.setEnd(node, i + 1);
            const cr = rg.getBoundingClientRect();
            if (!cr.width || Math.abs(cr.top - mr.top) > mr.height) return; // on another line: the break is the space
            const gap = last ? mr.left - cr.right : cr.left - mr.right;
            if (gap < fs * 0.12) out.glued.push(last ? `${s.trim().slice(-12)}|${m.textContent.slice(0, 8)}` : `${m.textContent.slice(0, 8)}|${s.trim().slice(0, 12)}`);
          };
          near(m.nextSibling, false);
          near(m.previousSibling, true);
        }
      }
      return out;
    });
    check(lines.outside.length === 0, `${where}: a written line stays inside its card${lines.outside.length ? ' — ' + lines.outside.slice(0, 4).join(' | ') : ''}`);
    check(lines.glued.length === 0, `${where}: no word glued to a formula in a written line${lines.glued.length ? ' — ' + [...new Set(lines.glued)].slice(0, 6).join(' | ') : ''}`);
    const tiny = t.tiny;
    if (PHONE || fontFloor !== false) check(tiny.length === 0, `${where}: ${PHONE ? 'on the phone ' : ''}no visible text under 12 px${tiny.length ? ' — ' + tiny.slice(0, 8).join(' | ') + (tiny.length > 8 ? ` (+${tiny.length - 8})` : '') : ''}`);
    if (exit) {
      const hit = await reachable(page, exit);
      check(Boolean(hit), `${where}: a way out is on screen and reachable (${hit ?? exit.join(' / ')})`);
    }
    if (sound) {
      const hit = await reachable(page, Array.isArray(sound) ? sound : ['[data-di-sound]']);
      check(Boolean(hit), `${where}: the sound button is on screen and reachable`);
    }
    n += 1;
    const file = `${out}/${String(n).padStart(2, '0')}-${label}.png`;
    await page.screenshot({ path: file });
    console.log('shot', file);
    return file;
  }

  async function finish() {
    check(errors.length === 0, `no page error${errors.length ? ' — ' + errors.slice(0, 3).join(' | ') : ''}`);
    const ce = [...new Set(consoleErrors)];
    check(ce.length === 0, `no console error${ce.length ? ' — ' + ce.slice(0, 3).join(' | ') : ''}`);
    if (shrunk.size) console.log('note: content scaled below ×0.8 to fit at:', [...shrunk].map(([k, v]) => `${k} @ ${v}`).join('; '));
    console.log(`walk ${name} @ ${SIZE_NAME}: ${oks} ok, ${fails.length} FAIL, ${Math.round((Date.now() - t0) / 1000)} s`);
    if (fails.length) console.log('failed:\n  - ' + fails.join('\n  - '));
    if (browser) await browser.close();
  }

  /** Runs the body; an exception (a hard expectation, a timeout) is printed and the walk still finishes. */
  async function run(body) {
    try {
      await body();
    } catch (e) {
      if (!fails.length || !String(e.message).startsWith(fails.at(-1))) {
        console.log('FAIL', `the walk stopped: ${String(e.message).split('\n')[0]}`);
        fails.push(`stopped: ${String(e.message).split('\n')[0]}`);
      }
      process.exitCode = 1;
    }
    await finish();
  }

  /** A TEACHER's session (same mocks): every stage of a world's map open from the start, nothing sent (`lessonEntry.teacherInWorld`). */
  const teacher = (o) => student({ ...o, role: 'teacher' });

  return { out, expect, check, student, teacher, shot, ff, reachable, run, errors };
}

// ───────────────────────────── arithmetic the walks compute THEMSELVES (never the lesson's own answers) ─────────────────────────────
export const divisorsOf = (a) => {
  const out = [];
  for (let d = 1; d <= a; d += 1) if (a % d === 0) out.push(d);
  return out;
};
export const isqrt = (a) => {
  let d = 0;
  while ((d + 1) * (d + 1) <= a) d += 1;
  return d;
};
export const digitSum = (a) => String(a).split('').reduce((s, x) => s + Number(x), 0);
/** What a divisibility rule reads in the number: the units for 2 and 5, the sum of the digits for 3 and 9, the last two digits for 4. */
export const readingOf = (a, b) => (b === 2 || b === 5 ? a % 10 : b === 3 || b === 9 ? digitSum(a) : a % 100);
