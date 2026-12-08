// « La séance en classe » of a lesson, as the TEACHER meets it — the board, the written memo, the rules revised (moment ②, the
// launch-kit families' cards), the warm-up's families, the class test. Written for the 14 compiler-built lessons of 2026-12-03
// (their `board/{script,memo}.js`, `content/class-tests/3e/<id>.json`, the fifteen families of `familiesAlgebra.js` /
// `familiesFunctions.js`); `trouver-le-pgcd` is the reference of the old model (its bridge must still be there).
//
//   E2E_BASE=http://localhost:5187 E2E_SIZE=1366x768 node apps/web/e2e/class-board.mjs <outDir> --lesson=<id>
//
// The API is doubled IN the browser (a teacher, class 7 of 35 students, the lesson's default class test read from
// `content/class-tests`) — the same double as `lib/lessonWalk/board.mjs`; no login, no seed. The lesson's script and the
// families are imported from the running Vite server (`/src/…`), so the walk knows each step's `answer` without a copy.
//
//   1. the board (`/enseignant/seance/<id>?classe=7` → « La leçon au tableau »): EVERY step, a screenshot each; at each:
//      nothing scrolls / leaves the window / leaves its card, no text under 12 px (an SVG text measured ON SCREEN), no raw
//      `$…$` nor `\command` outside KaTeX, no plank bridge outside `trouver-le-pgcd`, the figure of a step drawn (an SVG
//      with marks and labels, not a bare grid); a `situation` card revealed; an `ask` played — a wrong card, then the right
//      one(s) — its cards present, and, when the board deals them (`askDealt`: no bridge, no figure), not always in the
//      same order over several displays;
//   2. the written memo (`/enseignant/cours/<id>/memoire`), every part, the same checks;
//   3. the warm-up: moment ② (the families' rule cards, each example shown); then the families' QUESTIONS — in the
//      lesson's LaunchKit when its world has one (a wrong answer first: the message must not hold the right answer; then
//      the right one), otherwise played by the kit's own `makeQuestion` / `grade` in the page (no screen shows them);
//   4. the class test (moments ① and ④): every question shot, the first one missed (never « faux », the answer not shown
//      before « Voir la réponse »), the result.
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GL_ARGS } from './lib/gpu.mjs';
import { FLOOR_PX } from './lib/walk.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const WEB = join(HERE, '..');
const ROOT = join(WEB, '../..');
const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const SIZE = (process.env.E2E_SIZE || '1366x768').split('x').map(Number);
const OUT_ROOT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '/tmp/class-board';
const ONLY = process.argv.find((a) => a.startsWith('--lesson='))?.slice(9) ?? null;
const REFERENCE = 'trouver-le-pgcd';
const LESSONS = [
  'oppose-d-une-expression',
  'double-distributivite',
  'difference-de-deux-carres',
  'prouver-avec-le-calcul-litteral',
  'puissances-d-exposant-negatif',
  'notation-scientifique-en-probleme',
  'racine-carree-en-probleme',
  'calculer-avec-des-fractions',
  'mettre-un-probleme-en-equation',
  'equation-produit-nul',
  'equation-x-carre-egal-a',
  'notion-de-fonction',
  'lire-une-fonction',
  'antecedent-par-le-calcul',
  REFERENCE,
];
/** The worlds that mount the launch kit (`kit/LessonWorld.jsx`); the flat worlds have their own warm-up road. */
const KIT_WORLDS = ['divisor-isles', 'nile-pyramids', 'root-courts', 'mission-isle'];
const WRONG_WORD = /\bfau(?:x|sse)\b/i;

/** The folder of a lesson under `src/lessons/college/<grade>/`. */
function lessonDir(id) {
  const top = join(WEB, 'src/lessons/college');
  const walk = (d) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (!statSync(p).isDirectory()) continue;
      if (n === id && existsSync(join(p, 'lesson.config.js'))) return p;
      if (n === 'legacy') continue;
      const r = walk(p);
      if (r) return r;
    }
    return null;
  };
  return walk(top);
}

const NAMES = [
  ['Louis', 'Martin'],
  ['Emma', 'Bernard'],
  ['Hugo', 'Dubois'],
  ['Léa', 'Thomas'],
  ['Nathan', 'Robert'],
  ['Chloé', 'Richard'],
  ['Gabriel', 'Petit'],
  ['Inès', 'Durand'],
  ['Adam', 'Leroy'],
  ['Jade', 'Moreau'],
  ['Raphaël', 'Simon'],
  ['Manon', 'Laurent'],
];

async function walkLesson(browser, id) {
  const OUT = join(OUT_ROOT, id);
  mkdirSync(OUT, { recursive: true });
  const dir = lessonDir(id);
  if (!dir) throw new Error(`no folder for the lesson ${id}`);
  const src = `/${relative(WEB, dir)}`; // « /src/lessons/college/3e/… »
  const config = readFileSync(join(dir, 'lesson.config.js'), 'utf8');
  const basePath = /LESSON_BASE_PATH = '([^']+)'/.exec(config)?.[1];
  const pack = existsSync(join(dir, 'lesson.pack.js')) ? readFileSync(join(dir, 'lesson.pack.js'), 'utf8') : '';
  const worldId = /world:\s*\{\s*id:\s*'([^']+)'/.exec(pack)?.[1] ?? /id:\s*'([a-z-]+)'/.exec(pack.split('world')[1] ?? '')?.[1] ?? null;
  const testFile = join(ROOT, 'content/class-tests/3e', `${id}.json`);
  const DEFAULT = existsSync(testFile) ? JSON.parse(readFileSync(testFile, 'utf8')) : null;

  const t0 = Date.now();
  let oks = 0;
  const fails = [];
  const notes = [];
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
  const note = (msg) => {
    notes.push(msg);
    console.log('NOTE', msg);
  };
  console.log(`\n══ ${id} (world ${worldId ?? '?'}) — ${src}`);
  check(Boolean(DEFAULT), `the class test exists: content/class-tests/3e/${id}.json`);

  const STUDENTS = Array.from({ length: 35 }, (_, i) => ({
    id: 500 + i,
    firstName: NAMES[i % 12][0] + (i >= 12 ? ` ${i}` : ''),
    lastName: NAMES[(i * 5) % 12][1],
    grade: '3e',
  }));
  const ctx = await browser.newContext({ viewport: { width: SIZE[0], height: SIZE[1] }, deviceScaleFactor: 1 });
  await ctx.addInitScript(
    ([students, def, lessonId]) => {
      localStorage.setItem('token', 'qa-fake-token');
      window.__classFast = true;
      window.__launchFast = true;
      window.__paperFast = true;
      const db = (window.__api = { seating: null, sessions: [] });
      const json = (body, status = 200) =>
        new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
      const real = window.fetch.bind(window);
      window.fetch = async (input, init = {}) => {
        const url = typeof input === 'string' ? input : input.url;
        if (!url.includes('/api/')) return real(input, init);
        const method = (init.method ?? 'GET').toUpperCase();
        let body = null;
        try {
          body = init.body ? JSON.parse(init.body) : null;
        } catch {
          body = null;
        }
        if (url.includes('/auth/me'))
          return json({
            success: true,
            user: {
              id: 77,
              name: 'Claire Durand',
              firstName: 'Claire',
              lastName: 'Durand',
              role: 'teacher',
              roles: ['teacher'],
              email_verified_at: '2026-09-01T00:00:00Z',
              emailVerified: true,
              nameComplete: true,
            },
          });
        if (/\/teacher\/classrooms(\?|$)/.test(url))
          return json({ success: true, classrooms: [{ id: 7, name: '3e B', grade: '3e', status: 'active' }] });
        if (url.includes('/teacher/classrooms/7/students')) return json({ success: true, students });
        if (url.includes('/teacher/classrooms/7/seating')) {
          if (method === 'PUT') db.seating = body;
          return json({ success: true, seating: db.seating });
        }
        if (url.includes('/teacher/classrooms/7/class-sessions')) {
          if (method === 'POST') {
            const s = {
              uuid: body?.uuid,
              lessonCode: body?.lessonCode,
              moment: body?.moment,
              finishedAt: '2026-12-03T09:00:00Z',
              summary: { ...(body?.summary ?? {}), right: 0, total: body?.answers?.length ?? 0, items: [] },
            };
            db.sessions.unshift(s);
            return json({ success: true, session: s }, 201);
          }
          return json({ success: true, sessions: db.sessions, turns: {} });
        }
        if (url.includes('/teacher/class-tests/'))
          return def
            ? json({
                success: true,
                lessonCode: lessonId,
                default: { version: def.version, start: def.start, end: def.end, pool: def.pool },
                mine: null,
              })
            : json({ success: false }, 404);
        return json({ success: true, data: [] });
      };
    },
    [STUDENTS, DEFAULT, id],
  );
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.log('pageerror', e.message);
  });
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|fonts|ERR_|Failed to load resource|\[vite\]/.test(m.text())) {
      errors.push(`console.error: ${m.text().slice(0, 160)}`);
      console.log('console.error', m.text().slice(0, 300));
    }
  });
  let n = 0;
  const snap = async (name) => {
    // the board's red pointer follows the mouse: park it in the bottom-right corner, off the text, before the picture
    await page.mouse.move(SIZE[0] - 2, SIZE[1] - 2).catch(() => {});
    await page.waitForTimeout(60);
    n += 1;
    const file = `${OUT}/${String(n).padStart(2, '0')}-${name.replace(/[^a-z0-9-]+/gi, '-').slice(0, 60)}.png`;
    await page.screenshot({ path: file });
    console.log('shot', file);
    return file;
  };

  /** A click a teacher could not make (covered, out of the window) is a FAIL — then the button is pressed by script to go on. */
  const tap = async (sel, what = sel) => {
    try {
      await page.click(sel, { timeout: 4000 });
    } catch {
      check(false, `${what}: the button ${sel} cannot be clicked (covered or out of the window)`);
      await page.evaluate((x) => document.querySelector(x)?.click(), sel);
    }
  };
  /**
   * The checks of every screen. `root`: the screen's box (the board `.cs-root`, the memo `[data-board-memo]`).
   * `bridgeOk`: a plank bridge may be drawn (the reference lesson only).
   */
  const screen = async (name, { root = '.cs-root', bridgeOk = id === REFERENCE, cards = true, faux = true, page: isPage = false } = {}) => {
    await page.waitForTimeout(350);
    const r = await page.evaluate(
      ([ROOT, FLOOR, CARDS]) => {
        const out = { bad: [], tiny: [], raw: [], bridge: 0, figures: [], text: '' };
        const box = document.querySelector(ROOT);
        if (!box) {
          out.bad.push(`no ${ROOT} on screen`);
          return out;
        }
        const nm = (el) => `${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className).split(' ').slice(0, 2).join('.')}`;
        for (const el of box.querySelectorAll('*')) {
          if (el.closest('svg, .katex')) continue;
          const cs = getComputedStyle(el);
          if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 2) out.bad.push(`scrolls: ${nm(el)}`);
          if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 2) out.bad.push(`scrolls sideways: ${nm(el)}`);
          if (
            cs.overflow === 'hidden' &&
            el.closest('.cs-lesson') &&
            !el.matches('.cs-cue span, .cs-bridgebox, .cs-mini button, .cs-bigstep > span') &&
            (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2)
          )
            out.bad.push(`clips its content: ${nm(el)}`);
        }
        if (CARDS)
          for (const card of box.querySelectorAll(
            '.cs-scene, .cs-rule, .cs-lesson__top, .cs-plankcard, .cs-copy article, .cs-stmts li, .cs-sitcard, .cs-askstep__body, .cs-askfig, .cs-sitfacts li',
          )) {
            const b = card.getBoundingClientRect();
            if (b.width < 2) continue;
            if (b.top < -1 || b.bottom > innerHeight + 1 || b.left < -1 || b.right > innerWidth + 1) out.bad.push(`leaves the window: ${nm(card)}`);
            for (const el of card.querySelectorAll('*')) {
              if (el.closest('svg') && el.tagName !== 'svg') continue;
              const q = el.getBoundingClientRect();
              if (q.width > 0 && q.height > 0 && (q.bottom > b.bottom + 2 || q.top < b.top - 2 || q.left < b.left - 2 || q.right > b.right + 2))
                out.bad.push(`out of ${nm(card)}: ${nm(el)} « ${(el.textContent ?? '').trim().slice(0, 20)} »`);
            }
          }
        const cue = box.querySelector('.cs-cue span');
        if (cue && cue.scrollWidth > cue.clientWidth + 1) out.bad.push('the oral question is cut');
        for (const k of box.querySelectorAll('.katex')) if (k.getClientRects().length > 1) out.bad.push(`a formula breaks across two lines « ${k.textContent.slice(0, 24)} »`);
        if (document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1)
          out.bad.push(`the page itself scrolls (${document.documentElement.scrollWidth}×${document.documentElement.scrollHeight})`);
        // text: the window cuts it? under 12 px (an SVG text measured on screen)? raw LaTeX?
        const zoomOf = (el) => {
          let z = 1;
          for (let x = el; x && x.nodeType === 1; x = x.parentElement) z *= parseFloat(getComputedStyle(x).zoom) || 1;
          return z;
        };
        const scaleOf = (el) => {
          if (el instanceof SVGGraphicsElement && el.ownerSVGElement) {
            const bb = el.getBBox();
            const rr = el.getBoundingClientRect();
            if (bb.width > 0 && bb.height > 0) return Math.min(rr.width / bb.width, rr.height / bb.height);
          }
          return zoomOf(el);
        };
        const wk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
        for (let t = wk.nextNode(); t; t = wk.nextNode()) {
          const p = t.parentElement;
          if (!p || !t.nodeValue.trim() || p.closest('script, style, .katex-mathml, title')) continue;
          if (!p.getClientRects().length) continue;
          const cs = getComputedStyle(p);
          if (cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
          const q = p.getBoundingClientRect();
          if (q.width <= 1 || q.height <= 1) continue;
          const range = document.createRange();
          range.selectNodeContents(t);
          const g = range.getBoundingClientRect();
          if (g.width > 0 && (g.bottom > innerHeight + 2 || g.right > innerWidth + 2 || g.left < -2 || g.top < -2))
            out.bad.push(`text cut by the window « ${t.nodeValue.trim().slice(0, 24)} »`);
          if (q.bottom < 0 || q.top > innerHeight) continue;
          if (!p.closest('.katex')) out.text += ` ${t.nodeValue}`;
          if (!p.closest('.katex') && /\$|\\[a-zA-Z]{2,}/.test(t.nodeValue)) out.raw.push(t.nodeValue.trim().slice(0, 60));
          const el = p.closest('.katex') ?? p;
          const px = parseFloat(getComputedStyle(el).fontSize) * scaleOf(el);
          if (px < FLOOR) out.tiny.push(`${nm(el)} ${px.toFixed(1)}px « ${t.nodeValue.trim().slice(0, 20)} »`);
        }
        // a plank bridge: BoardBridge's `.bb`, the bar of a plank card `.bbar`, the situation's bridge box
        out.bridge = box.querySelectorAll('svg.bb, .bb, .bbar, .cs-bridgebox').length;
        // the figures of the screen: marks and labels drawn
        for (const f of [...box.querySelectorAll('[data-cs-figure], .cs-askfig, figure')].filter((x) => x.matches('[data-cs-figure], .cs-askfig') || x.querySelector('svg'))) {
          const svg = f.querySelector('svg');
          if (!svg) {
            out.figures.push({ kind: f.dataset.csFigure ?? 'memo', empty: true, why: 'no SVG' });
            continue;
          }
          const c = (s) => svg.querySelectorAll(s).length;
          const r0 = svg.getBoundingClientRect();
          if (r0.width === 0 && r0.height === 0) continue; // a figure of a part not on screen
          const marks = c('path') + c('polygon') + c('polyline') + c('circle') + c('ellipse') + c('rect');
          const texts = [...svg.querySelectorAll('text')].filter((x) => x.textContent.trim()).length;
          out.figures.push({
            kind: f.dataset.csFigure ?? 'memo',
            lines: c('line'),
            marks,
            texts,
            w: Math.round(r0.width),
            h: Math.round(r0.height),
            empty: marks === 0 || r0.width < 40 || r0.height < 40,
          });
        }
        return { ...out, bad: [...new Set(out.bad)], tiny: [...new Set(out.tiny)], raw: [...new Set(out.raw)] };
      },
      [root, FLOOR_PX, cards],
    );
    if (isPage) {
      // a page of the teacher's space (the memo): it may be taller than the window — said, not failed
      const tall = r.bad.filter((b) => /page itself scrolls|cut by the window/.test(b));
      if (tall.length) note(`${name}: the page is taller than the window — ${tall[0]}`);
      r.bad = r.bad.filter((b) => !tall.includes(b));
    }
    check(r.bad.length === 0, `${name}: nothing scrolls, leaves the window or its card${r.bad.length ? ' — ' + r.bad.slice(0, 6).join(' | ') : ''}`);
    check(r.tiny.length === 0, `${name}: no text under 12 px${r.tiny.length ? ' — ' + r.tiny.slice(0, 6).join(' | ') : ''}`);
    check(r.raw.length === 0, `${name}: no raw formula ($ or \\command) as text${r.raw.length ? ' — ' + r.raw.map((x) => `« ${x} »`).join(' | ') : ''}`);
    if (faux) check(!WRONG_WORD.test(r.text), `${name}: never « faux »`);
    if (!bridgeOk) check(r.bridge === 0, `${name}: no plank bridge (only « L’archipel des diviseurs » has one)${r.bridge ? ` — ${r.bridge} bridge element(s)` : ''}`);
    for (const f of r.figures)
      check(!f.empty, `${name}: the figure (${f.kind}) is drawn — ${f.marks ?? 0} marks, ${f.lines ?? 0} lines, ${f.texts ?? 0} labels, ${f.w}×${f.h}${f.why ? ` (${f.why})` : ''}`);
    // typography the teacher would see: a straight apostrophe, a space before « : » missing, « ... »
    const typo = [];
    if (/[A-Za-zÀ-ÿ]'[A-Za-zÀ-ÿ]/.test(r.text)) typo.push('a straight apostrophe');
    if (/[a-zà-ÿ0-9)][:;!?](\s|$)/i.test(r.text.replace(/https?:\S+/g, '').replace(/\d:\d/g, ''))) typo.push('no space before « : ; ! ? »');
    if (/\.\.\./.test(r.text)) typo.push('« ... » for « … »');
    if (/"/.test(r.text)) typo.push('straight quotes');
    check(typo.length === 0, `${name}: French typography${typo.length ? ' — ' + typo.join(', ') : ''}`);
    await snap(name);
    return r;
  };

  try {
    // ══════════════════ 1. the board ══════════════════
    const S = await (async () => {
      await page.goto(`${BASE}/enseignant/seance/${id}?classe=7`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('[data-cs-hour]', { timeout: 60000 });
      return page.evaluate(async (path) => {
        const m = await import(path);
        const script = m.SCRIPT ?? m.default;
        return {
          title: script.title,
          steps: script.steps.map((s) => ({
            id: s.id,
            kind: s.kind,
            options: s.options ?? null,
            answer: s.answer ?? null,
            figure: Boolean(s.figure),
            bridge: Boolean(s.bridge),
            text: s.text ?? null,
            question: s.question ?? null,
            after: s.after ?? null,
          })),
        };
      }, `${src}/board/script.js`);
    })();
    console.log(`NOTE  the script « ${S.title} »: ${S.steps.length} steps — ${S.steps.map((s) => s.kind).join(', ')}`);
    await snap('setup');
    await page.click('[data-cs-open="lesson"]');
    const askOrders = {};
    const optsOnScreen = () =>
      page.$$eval('[data-cs-ask-option]', (els) => els.map((e) => e.getAttribute('data-cs-ask-option')));
    const clickOption = (o) =>
      page.evaluate((v) => {
        const b = [...document.querySelectorAll('[data-cs-ask-option]')].find((e) => e.getAttribute('data-cs-ask-option') === v);
        b?.click();
        return Boolean(b);
      }, String(o));
    for (const [k, s] of S.steps.entries()) {
      if (k > 0) await tap('[data-cs-lesson-next]');
      await page.waitForSelector(`[data-cs-lesson-step="${s.id}"]`, { timeout: 15000 });
      const label = `step${String(k + 1).padStart(2, '0')}-${s.kind}-${s.id}`;
      if (s.kind === 'situation') {
        const plain = (await page.locator('[data-cs-situation="card"]').count()) === 1;
        if (id !== REFERENCE) check(plain, `${s.id}: the situation is the plain card (no bridge) of a flat world`);
        await screen(label);
        if (await page.locator('[data-cs-sit-reveal]').count()) {
          await tap('[data-cs-sit-reveal]');
          await page.waitForSelector('[data-cs-sit-after]');
          await screen(`${label}-after`);
        } else if (await page.locator('[data-cs-sit-try]').count()) {
          await tap('[data-cs-sit-try]');
          await page.waitForSelector('[data-cs-verdict]', { timeout: 15000 });
          await page.waitForTimeout(900);
          await screen(`${label}-built`);
        }
        continue;
      }
      if (s.kind === 'ask') {
        const shown = await optsOnScreen();
        check(
          shown.length >= 2 && shown.length === (s.options?.length ?? 0) && [...shown].sort().join('|') === s.options.map(String).sort().join('|'),
          `${s.id}: its ${s.options?.length} choices are on the board (${shown.join(' · ')})`,
        );
        askOrders[s.id] = { first: shown.join('|'), dealt: id !== REFERENCE, fig: s.figure, n: shown.length };
        await screen(`${label}-open`);
        const answer = (s.answer ?? []).map(String);
        const wrong = shown.find((o) => !answer.includes(o));
        if (wrong != null) {
          await clickOption(wrong);
          await tap('[data-cs-ask-check]');
          await page.waitForSelector('[data-cs-ask-result]');
          const res = await page.evaluate((ans) => {
            const r = document.querySelector('[data-cs-ask-result]');
            const tex = [...r.querySelectorAll('annotation')].map((a) => a.textContent).join(' ');
            const held = [...document.querySelectorAll('.cs-plankcard.is-held')].map((e) => e.getAttribute('data-cs-ask-option'));
            const said = r.textContent;
            const leak = ans.filter((a) => {
              const bare = a.replace(/\$/g, '').trim();
              return bare.length > 0 && (said.includes(bare) || tex.includes(bare));
            });
            return { kind: r.dataset.csAskResult, said, held, leak };
          }, answer);
          check(res.kind === 'look', `${s.id}: a wrong card (${wrong}) is met by « look », not a verdict word (« ${res.said.trim().slice(0, 60)} »)`);
          check(!WRONG_WORD.test(res.said), `${s.id}: the miss never says « faux »`);
          if (res.held.length) note(`${s.id}: after a MISS the right card(s) turn green (${res.held.join(', ')}) — the board shows the answer`);
          if (res.leak.length) note(`${s.id}: after a MISS the proof writes the right answer (${res.leak.join(', ')}) — « ${res.said.trim().slice(0, 90)} »`);
          await screen(`${label}-miss`);
          await tap('[data-cs-ask-again]');
        }
        for (const o of answer) await clickOption(o);
        await tap('[data-cs-ask-check]');
        await page.waitForSelector('[data-cs-ask-result]');
        check((await page.getAttribute('[data-cs-ask-result]', 'data-cs-ask-result')) === 'right', `${s.id}: the script's answer (${answer.join(', ')}) is taken as right`);
        await screen(`${label}-right`);
        continue;
      }
      if (s.kind === 'name' && (await page.locator('[data-cs-recall]').count())) {
        await screen(label);
        await tap('[data-cs-recall]');
        await screen(`${label}-recall`);
        continue;
      }
      await screen(label);
    }
    check((await page.$$('[data-cs-rail]')).length === S.steps.length, `the rail holds the ${S.steps.length} steps`);
    await snap('board-last');

    // the cards are DEALT anew at each display: re-display every dealt station through the rail (another station, then back)
    for (const [k, s] of S.steps.entries()) {
      const o = askOrders[s.id];
      if (!o || o.n < 2) continue;
      const orders = new Set([o.first]);
      const tries = o.n === 2 ? 7 : 4;
      for (let t = 0; t < tries && orders.size < 2; t += 1) {
        await page.click(`[data-cs-rail="${k === 0 ? 1 : 0}"]`);
        await page.waitForTimeout(80);
        await page.click(`[data-cs-rail="${k}"]`);
        await page.waitForSelector(`[data-cs-lesson-step="${s.id}"]`);
        orders.add((await optsOnScreen()).join('|'));
      }
      if (o.dealt) check(orders.size > 1, `${s.id}: its cards are dealt anew — ${orders.size} order(s) over ${tries + 1} displays${o.fig ? ' (a figure station: dealt too since 2026-12-03)' : ''}`);
      else note(`${s.id}: a ${s.figure ? 'figure' : 'bridge'} station keeps the script's order (${orders.size} order(s) seen)`);
    }

    // ══════════════════ 3a. moment ②: the rules revised (the launch-kit families' cards) ══════════════════
    await page.goto(`${BASE}/enseignant/seance/${id}?classe=7`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-cs-hour]', { timeout: 60000 });
    const reviseOpen = await page.locator('[data-cs-open="revise"]').isEnabled();
    const reviseLabel = (await page.textContent('[data-cs-open="revise"]'))?.replace(/\s+/g, ' ').trim();
    check(reviseOpen, `moment ② « rules revised » opens (${reviseLabel})`);
    if (reviseOpen) {
      await page.click('[data-cs-open="revise"]');
      await page.waitForSelector('[data-cs-revise-card]');
      for (let c = 0; c < 20; c += 1) {
        const cid = await page.getAttribute('[data-cs-revise-card]', 'data-cs-revise-card');
        await screen(`rule${String(c + 1).padStart(2, '0')}-${cid}`);
        if (await page.locator('[data-cs-rule-show]').count()) {
          await tap('[data-cs-rule-show]');
          await page.waitForSelector('[data-cs-rule-example]');
          await screen(`rule${String(c + 1).padStart(2, '0')}-${cid}-example`);
        }
        const nx = await page.getAttribute('[data-cs-revise-next]', 'data-cs-revise-next');
        if (nx !== 'next') break;
        await tap('[data-cs-revise-next]');
        await page.waitForFunction((x) => document.querySelector('[data-cs-revise-card]')?.dataset.csReviseCard !== x, cid);
      }
    }

    // ══════════════════ 4. the class test: moments ① and ④ ══════════════════
    for (const moment of ['start', 'end']) {
      if (!DEFAULT?.[moment]?.length) continue;
      await page.goto(`${BASE}/enseignant/seance/${id}?classe=7`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('[data-cs-hour]', { timeout: 60000 });
      await page.click(`[data-cs-begin="${moment}"]`);
      await page.waitForSelector('[data-cs-play]', { timeout: 15000 });
      for (let k = 0; k < DEFAULT[moment].length; k += 1) {
        await page.waitForFunction(() => window.__classSession?.q && !window.__classSession.said);
        const { q } = await page.evaluate(() => ({ q: window.__classSession.q }));
        const tag = `test-${moment}-q${k + 1}-${q.kind}`;
        await screen(tag, { cards: false, faux: false });
        const good = k !== 0; // the first question missed on purpose
        if (q.kind === 'number') {
          // the keypad (2026-12-03): ten digits at most, a sign key `-` (it toggles), a decimal comma `,`
          const ok = /^-?\d+([.,]\d+)?$/.test(String(q.answer)) && String(q.answer).replace(/\D/g, '').length <= 10;
          check(ok, `${tag}: the answer « ${q.answer} » can be typed on the board's keypad (sign, comma, 10 digits at most)`);
          const typed = String(good ? q.answer : Number(String(q.answer).replace(',', '.')) + 1).replace('.', ',');
          for (const d of typed) if (await page.locator(`[data-cs-key="${d}"]`).count()) await page.click(`[data-cs-key="${d}"]`);
          await page.click('[data-cs-key="ok"]');
        } else if (q.kind === 'choice') {
          await page.click(`[data-cs-option="${good ? q.answer : (q.answer + 1) % q.options.length}"]`);
        } else {
          await page.click(`[data-cs-option="${String(good ? q.answer : !q.answer)}"]`);
        }
        await page.waitForSelector('[data-cs-said]');
        const said = await page.getAttribute('[data-cs-said]', 'data-cs-said');
        check(said === (good ? 'right' : 'miss'), `${tag}: ${good ? 'the right answer is taken' : 'a wrong answer is met by a sentence'} (${said})`);
        if (!good) {
          const t = (await page.textContent('[data-cs-said]')) ?? '';
          check(!WRONG_WORD.test(t), `${tag}: the miss never says « faux » (« ${t.trim().slice(0, 60)} »)`);
          const shownRight = await page.locator('[data-cs-right-number], .cs-option.is-right, [data-cs-option].is-right').count();
          check(shownRight === 0, `${tag}: the right answer is not shown before « Voir la réponse »`);
          await screen(`${tag}-miss`, { cards: false, faux: false });
          if (await page.locator('[data-cs-reveal]').count()) {
            await page.click('[data-cs-reveal]');
            await screen(`${tag}-revealed`, { cards: false, faux: false });
          }
        }
        await tap('[data-cs-next]');
      }
      await page.waitForSelector('[data-cs-result]', { timeout: 15000 });
      await screen(`test-${moment}-result`, { cards: false, faux: false });
    }
    check(errors.length === 0, `no page error on the board${errors.length ? ' — ' + errors.slice(0, 3).join(' | ') : ''}`);

    // ══════════════════ 2. the written memo ══════════════════
    await page.goto(`${BASE}/enseignant/cours/${id}/memoire`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-board-memo]', { timeout: 60000 });
    await page.waitForTimeout(800);
    const parts = await page.$$eval('[data-memo-go]', (els) => els.map((e) => e.dataset.memoGo).filter((x) => x !== 'all'));
    check(parts.length >= 2, `the memo opens with its parts (${parts.join(', ')})`);
    for (const part of parts) {
      await page.click(`[data-memo-go="${part}"]`);
      await page.waitForTimeout(450);
      await screen(`memo-${part}`, { root: '[data-board-memo]', cards: false, page: true });
      if (/open|situation|ouverture/i.test(part)) {
        const t = (await page.textContent('[data-board-memo]'))?.replace(/\s+/g, ' ') ?? '';
        const sit = S.steps.find((x) => x.kind === 'situation');
        console.log(`NOTE  memo « ${part} »: ${t.slice(0, 600)}`);
        if (sit) console.log(`NOTE  the board's situation: ${sit.text} — ${sit.question}`);
      }
    }

    // ══════════════════ 3b. the warm-up's families: their questions ══════════════════
    const fam = await page.evaluate(
      async ([lessonId, corePath]) => {
        const net = await import(corePath);
        const F = await import('/src/lessons/common/launchkit/families.js');
        const A = await import('/src/lessons/common/launchkit/familiesAlgebra.js');
        const G = await import('/src/lessons/common/launchkit/familiesFunctions.js');
        const OPS = { ...(A.ALGEBRA_OPS ?? {}), ...(G.FUNCTION_OPS ?? {}) };
        const tools = net.toolsForLesson(lessonId).map((t) => ({ id: t.id, weight: t.weight ?? null, fam: Boolean(F.FAMILIES[t.id]) }));
        let seed = 20261203;
        const rand = () => {
          seed = (seed * 16807) % 2147483647;
          return (seed - 1) / 2147483646;
        };
        const report = [];
        for (const t of tools.filter((x) => x.fam)) {
          const f = F.FAMILIES[t.id];
          for (const level of [1, 2])
            for (const form of f.forms[level] ?? []) {
              const q = F.makeQuestion(rand, t.id, level, form, {});
              const r = { item: t.id, level, form, gesture: q.gesture };
              if (q.gesture === 'sort') {
                const right = Object.fromEntries(q.cards.map((c) => [c.id, c.bin]));
                r.rightOk = F.grade(q, right).correct;
                const wrongCard = q.cards.find((c) => c.trap) ?? q.cards[0];
                const wrong = { ...right, [wrongCard.id]: wrongCard.bin === 'yes' ? 'no' : 'yes' };
                const g = F.grade(q, wrong);
                r.wrongOk = !g.correct;
                r.message = g.mistake ? F.MISTAKES[g.mistake] ?? `(no sentence for « ${g.mistake} »)` : 'On y reviendra';
                r.right = [];
              } else if (q.gesture === 'write') {
                const slots = F.slotsOf(q.tokens).map((x) => x.slot);
                let right = null;
                if (q.calc && OPS[q.calc.op]) right = OPS[q.calc.op].slots(q.calc);
                else if (slots.length === 1) {
                  for (let v = 0; v <= 999 && !right; v += 1) if (F.grade(q, { [slots[0]]: v }).correct) right = { [slots[0]]: v };
                }
                r.rightOk = Boolean(right) && F.grade(q, right).correct;
                if (right) {
                  const wrong = { ...right, [slots[0]]: Number(right[slots[0]]) === 999 ? 998 : Number(right[slots[0]]) + 1 };
                  const g = F.grade(q, wrong);
                  r.wrongOk = !g.correct;
                  r.message = g.mistake ? F.MISTAKES[g.mistake] ?? `(no sentence for « ${g.mistake} »)` : 'On y reviendra';
                  r.right = Object.values(right).map(String);
                  r.keypad = Object.values(right).every((v) => /^\d{1,3}$/.test(String(v)));
                }
              } else r.skip = true;
              r.prompt = String(q.prompt ?? '').slice(0, 80);
              report.push(r);
            }
        }
        return { tools, report };
      },
      [id, `/@fs${join(ROOT, 'packages/core/curriculum/fr/net/learningNet.js')}`],
    );
    console.log(`NOTE  the lesson's tools: ${fam.tools.map((t) => `${t.id}${t.weight ? `(${t.weight})` : ''}${t.fam ? '' : ' — NO family'}`).join(', ')}`);
    check(fam.tools.some((t) => t.fam), `at least one tool of the lesson has a warm-up family`);
    for (const r of fam.report) {
      const tag = `family ${r.item} level ${r.level} « ${r.form} » (${r.gesture})`;
      if (r.skip) {
        note(`${tag}: a gesture the walk does not play`);
        continue;
      }
      check(r.rightOk, `${tag}: the right answer (${(r.right ?? []).join(', ') || 'the bins'}) is graded right`);
      if (r.gesture === 'write') check(r.keypad, `${tag}: every box's answer can be typed on the keypad (${(r.right ?? []).join(', ')})`);
      check(r.wrongOk, `${tag}: a wrong answer is graded wrong`);
      const leak = (r.right ?? []).filter((v) => new RegExp(`(^|[^0-9])${v}([^0-9]|$)`).test(r.message ?? ''));
      check(leak.length === 0 && !WRONG_WORD.test(r.message ?? ''), `${tag}: the message of a miss holds neither the right answer nor « faux » (« ${r.message} »)`);
    }
    // the lesson's LaunchKit, when its world has one: played on screen
    if (KIT_WORLDS.includes(worldId)) {
      await page.goto(`${BASE}${basePath}?apercu=eleve`, { waitUntil: 'domcontentloaded' });
      const start = await page.waitForSelector('[data-di-start], [data-lesson-home-door]', { timeout: 60000 }).catch(() => null);
      if (start && (await page.locator('[data-di-start]').count()) === 0 && (await page.locator('[data-lesson-home-door="world"]').count())) {
        await page.click('[data-lesson-home-door="world"]');
        await page.waitForSelector('[data-di-start]', { timeout: 60000 });
      }
      await page.click('[data-di-start]');
      await page.waitForSelector('[data-launch-kit]', { timeout: 30000 });
      await page.waitForSelector('[data-lk-start]');
      await snap('launch-bag');
      await page.click('[data-lk-start]');
      const seen = new Set();
      for (let g = 0; g < 24; g += 1) {
        await page.waitForSelector('[data-lk-question], [data-lk-result], [data-lk-try], [data-lk-step-next], [data-lk-capsule-start]', { timeout: 15000 });
        if (await page.locator('[data-lk-result]').count()) break;
        if (await page.locator('[data-lk-step-next]').count()) {
          await page.click('[data-lk-step-next]');
          continue;
        }
        if (await page.locator('[data-lk-try]').count()) {
          await snap('launch-workshop');
          await page.click('[data-lk-try]');
          continue;
        }
        if (await page.locator('[data-lk-capsule-start]').count()) break;
        const q = await page.evaluate(() => window.__launch?.cur?.q ?? null);
        if (!q) break;
        const right = await page.evaluate(
          async ([qq]) => {
            const F = await import('/src/lessons/common/launchkit/families.js');
            const A = await import('/src/lessons/common/launchkit/familiesAlgebra.js');
            const G = await import('/src/lessons/common/launchkit/familiesFunctions.js');
            const OPS = { ...A.ALGEBRA_OPS, ...G.FUNCTION_OPS };
            if (qq.gesture === 'sort') return Object.fromEntries(qq.cards.map((c) => [c.id, c.bin]));
            if (qq.gesture !== 'write') return null;
            const slots = F.slotsOf(qq.tokens).map((x) => x.slot);
            if (qq.calc && OPS[qq.calc.op]) return OPS[qq.calc.op].slots(qq.calc);
            if (slots.length === 1) for (let v = 0; v <= 999; v += 1) if (F.grade(qq, { [slots[0]]: v }).correct) return { [slots[0]]: v };
            if (slots.length === 2)
              for (let a = 0; a <= 999; a += 1) for (let b = 0; b <= 99; b += 1) if (F.grade(qq, { [slots[0]]: a, [slots[1]]: b }).correct) return { [slots[0]]: a, [slots[1]]: b };
            return null;
          },
          [q],
        );
        if (!right) {
          note(`launch: a ${q.gesture} question of ${q.item} the walk cannot answer — stopped`);
          break;
        }
        const miss = !seen.has(q.item);
        seen.add(q.item);
        const given = { ...right };
        if (miss) {
          const k0 = Object.keys(given)[0];
          given[k0] = q.gesture === 'sort' ? (given[k0] === 'yes' ? 'no' : 'yes') : Number(given[k0]) === 999 ? 998 : Number(given[k0]) + 1;
        }
        await screen(`launch-${q.item}-${q.level}-${q.form}`, { root: '.lk-root', cards: false });
        if (q.gesture === 'sort') {
          for (let c = 0; c < q.cards.length; c += 1) {
            const cid = await page.getAttribute('[data-lk-card]', 'data-lk-card');
            await page.click(`[data-lk-send="${given[cid]}"]`);
          }
        } else {
          for (const [slot, v] of Object.entries(given)) {
            await page.click(`[data-lk-slot="${slot}"]`);
            for (const d of String(v)) await page.click(`[data-lk-key="${d}"]`);
          }
        }
        const before = (await page.textContent('.lk-stage')) ?? '';
        await page.evaluate(() => {
          window.__said = null;
          const o = new MutationObserver(() => {
            const el = document.querySelector('[data-lk-signal]');
            if (el && !window.__said) {
              window.__said = { kind: el.dataset.lkSignal, text: document.querySelector('.lk-stage').textContent };
              o.disconnect();
            }
          });
          o.observe(document.body, { childList: true, subtree: true, attributes: true });
        });
        await page.click('[data-lk-done]');
        const said = await (await page.waitForFunction(() => window.__said, null, { timeout: 8000 })).jsonValue();
        const fresh = said.text.split(/\s+/).filter((w) => !before.split(/\s+/).includes(w)).join(' ');
        if (miss) {
          const vals = q.gesture === 'write' ? Object.values(right).map(String) : [];
          const leak = vals.filter((v) => new RegExp(`(^|[^0-9])${v}([^0-9]|$)`).test(fresh));
          check(said.kind !== 'good' && leak.length === 0 && !WRONG_WORD.test(fresh), `launch ${q.item} (${q.form}): a miss is met without the right answer (« ${fresh.slice(0, 80)} »)`);
        } else check(said.kind === 'good', `launch ${q.item} (${q.form}): the right answer is taken (${said.kind})`);
        await page.waitForFunction(() => !document.querySelector('[data-lk-signal]'), null, { timeout: 8000 }).catch(() => {});
        await page.waitForTimeout(200);
      }
      if (await page.locator('[data-lk-result], [data-lk-capsule-start]').count()) await screen('launch-result', { root: '.lk-root', cards: false });
      check(seen.size > 0, `the lesson's launch kit asked ${seen.size} tool(s): ${[...seen].join(', ')}`);
    } else {
      note(`the world « ${worldId} » mounts no launch kit: the families' questions are reached by no screen of this lesson (played above in the page only)`);
    }
    check(errors.length === 0, `no page error${errors.length ? ' — ' + errors.slice(0, 3).join(' | ') : ''}`);
  } catch (e) {
    const msg = String(e.message).split('\n')[0];
    if (!fails.length || !msg.startsWith(fails.at(-1))) {
      console.log('FAIL', `the walk stopped: ${msg}`);
      fails.push(`stopped: ${msg}`);
    }
    process.exitCode = 1;
    await snap('stopped').catch(() => {});
  }
  await ctx.close();
  console.log(`walk class-board ${id} @ ${SIZE.join('x')}: ${oks} ok, ${fails.length} FAIL, ${notes.length} NOTE, ${Math.round((Date.now() - t0) / 1000)} s — ${n} screenshots in ${OUT}`);
  if (fails.length) console.log('failed:\n  - ' + fails.join('\n  - '));
  if (notes.length) console.log('notes:\n  - ' + notes.join('\n  - '));
}

const list = ONLY ? [ONLY] : LESSONS;
if (ONLY && !LESSONS.includes(ONLY)) console.log(`NOTE  ${ONLY} is not one of the walk's lessons — walked anyway`);
const browser = await chromium.launch({ args: GL_ARGS });
try {
  for (const id of list) await walkLesson(browser, id);
} finally {
  await browser.close();
}
