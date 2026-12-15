#!/usr/bin/env node
/**
 * WALK that PLAYS a lesson of method or a voiced challenge of « Le labo des énigmes » FROM ITS OWN CONTENT
 * (THINKING_LAB.md « The space around the challenges »), at 1366 × 768, on a REAL local API. It reads the beats the
 * server sends and answers each one that waits for the student: a wrong gesture first where the content declares one,
 * then the right one. The snail keeps its own walk (`thinking-voiced.mjs`), which also checks the gate's refusals.
 *
 *   # the API and a BUILT copy of the app, as in thinking-voiced.mjs
 *   E2E_BASE=http://localhost:4173 E2E_API=http://localhost:8010/api/v1 E2E_EMAIL=… E2E_PASSWORD=… \
 *     node apps/web/e2e/thinking-play.mjs <outDir> --lesson=scan            (a lesson, with a reload in the middle)
 *     node apps/web/e2e/thinking-play.mjs <outDir> --challenge=climbing-gym (a challenge: copy, last question, session)
 *
 * A new scene family adds its gestures to ACTS below. The right answer of a challenge's last question is never sent
 * by the server: the walk re-computes it from the content file and the numbers this student was dealt.
 * It fails on: a page error, a refused request, a text that leaves its box, a clip missing, a wrong choice that lights
 * the right one, a place that is not found again after a reload.
 */
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const out = args.find((a) => !a.startsWith('--')) ?? 'thinking-play-out';
const flag = (name, fallback = null) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? (args.includes(`--${name}`) ? true : fallback);
const BASE = process.env.E2E_BASE ?? 'http://localhost:4173';
const API = process.env.E2E_API ?? 'http://localhost:8010/api/v1';
const LESSON = flag('lesson');
const CHALLENGE = flag('challenge');
const SOON = Number(flag('soon', 4)) * 1000;
if (!LESSON === !CHALLENGE) throw new Error('give --lesson=<id> or --challenge=<id>');
mkdirSync(out, { recursive: true });
const CONTENT = join(dirname(fileURLToPath(import.meta.url)), '../../../content/thinking-lab');

const fail = [];
const check = (ok, what) => {
  console.log(`${ok ? '  ok ' : '  FAIL'} ${what}`);
  if (!ok) fail.push(what);
};

const login = await fetch(`${API}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify({ email: process.env.E2E_EMAIL, password: process.env.E2E_PASSWORD }),
}).then((r) => r.json());
if (!login.token) throw new Error('login refused: set E2E_EMAIL and E2E_PASSWORD to a student of the local database');
const api = (path, init = {}) => fetch(`${API}/thinking-lab${path}`, { ...init, headers: { Authorization: `Bearer ${login.token}`, Accept: 'application/json', ...(init.headers ?? {}) } });

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
// Many handles that wait for his hand pulse or wave without end (an infinite CSS animation): Playwright never finds
// them « stable », a hand clicks them anyway. A click is tried as usual first; if the element stays visible and enabled
// but unstable, it is clicked where it is. A hidden or disabled element still fails as before.
const rawClick = page.click.bind(page);
page.click = async (sel, opts = {}) => {
  if (opts.force) return rawClick(sel, opts);
  try {
    return await rawClick(sel, { ...opts, timeout: 4000 });
  } catch (e) {
    if (!/not stable/.test(String(e.message))) {
      if (!/Timeout/.test(e.name)) throw e;
      return rawClick(sel, opts);
    }
    const el = await page.waitForSelector(sel, { state: 'visible', timeout: opts.timeout ?? 30000 });
    if (await el.isDisabled()) throw new Error(`${sel} is disabled`);
    return rawClick(sel, { ...opts, force: true });
  }
};
const errors = [];
const refused = [];
const clips = new Map();
page.on('pageerror', (e) => errors.push(`page: ${e}`));
page.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(m.text().slice(0, 240)));
page.on('response', (r) => {
  const u = r.url().split('/thinking-lab')[1];
  if (!u) return;
  const clip = u.match(/\/voice\/([a-z0-9-]+)$/i)?.[1];
  if (clip) clips.set(clip, r.status());
  else if (r.status() >= 400) refused.push(`${r.status()} ${u}`);
});
await page.addInitScript((t) => localStorage.setItem('token', t), login.token);

let shots = 0;
const shot = (name) => page.screenshot({ path: join(out, `${String((shots += 1)).padStart(2, '0')}-${name}.png`) });
const stageIs = (s, timeout = 120000) => page.waitForSelector(`.tlp[data-tl-stage="${s}"]`, { timeout });
const quiet = (timeout = 60000) => page.waitForFunction(() => document.querySelector('.tlp')?.dataset.tlTalking === '', null, { timeout });
const zone = (kind, timeout = 120000) => page.waitForFunction((k) => document.querySelector('[data-tl-zone]')?.dataset.tlZone === k, kind, { timeout });
const zero = () => page.textContent('[data-tl-zero-says]').catch(() => '');
const type = async (sel, text) => { await page.fill(sel, ''); await page.type(sel, String(text)); };
const overflow = async (where) => {
  const bad = await page.evaluate(() =>
    [...document.querySelectorAll('.tlp-bubble,.tlp-card,.tlp-nb,.tlp-nb div:not(.x),.tlp-zone,.tlp-opt,.tlp-rail,.tlp-rail button,.tlp-mcard,.tlp-chip,.tlp-keyb,.tlp-rule,.tlp-kept')]
      .filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
      .map((el) => `${el.className.split(' ')[0]} « ${el.textContent.trim().slice(0, 40)} » (${el.scrollWidth}/${el.clientWidth} × ${el.scrollHeight}/${el.clientHeight})`));
  const off = await page.evaluate(() => {
    const s = document.querySelector('.tlp').getBoundingClientRect();
    return [...document.querySelectorAll('.tlp-bubble,.tlp-card,.tlp-zone,.tlp-rule,.tlp-btn')]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.right > s.right + 1 || r.bottom > s.bottom + 1 || r.left < s.left - 1 || r.top < s.top - 1); })
      .map((el) => `${el.className.split(' ')[0]} « ${el.textContent.trim().slice(0, 30)} » off the stage`);
  });
  const all = [...bad, ...off];
  check(all.length === 0, `${where}: nothing leaves its box${all.length ? ` — ${all.join(' · ')}` : ''}`);
};

/** The gestures of each scene family: a declared mistake is played first when the act has one. */
const ACTS = {
  sheet: {
    flap: async (a) => { await page.waitForSelector(`[data-tl-flap="${a.q}"].can`, { timeout: 120000 }); await page.click(`[data-tl-flap="${a.q}"]`); },
    scan: async () => {
      await page.waitForSelector('[data-tl-mode="scan"]', { timeout: 120000 });
      const s = await page.locator('[data-tl-scanner]').boundingBox();
      const sheet = await page.locator('[data-tl-scene="sheet"]').first().boundingBox();
      await page.mouse.move(s.x + s.width / 2, s.y + s.height / 2);
      await page.mouse.down();
      for (let y = s.y; y <= sheet.y + sheet.height + 20; y += 14) { await page.mouse.move(s.x + s.width / 2, y); await page.waitForTimeout(25); }
      await page.mouse.up();
    },
    words: async (a) => {
      await page.waitForSelector('[data-tl-word].can', { timeout: 120000 });
      const bad = Object.keys(a.say ?? {}).find((k) => !a.good.includes(k));
      if (bad) { await page.click(`[data-tl-word="${bad}"]`); await page.waitForTimeout(900); await shot('word-wrong'); }
      for (const k of a.good) { await page.click(`[data-tl-word="${k}"]`); await page.waitForTimeout(900); }
    },
    question: async (a) => {
      await page.waitForSelector('[data-tl-mode="questions"]', { timeout: 120000 });
      const bad = Object.keys(a.say ?? {}).map(Number).find((n) => n !== Number(a.answer));
      if (bad) { await page.click(`[data-q="${bad}"]`); await page.waitForTimeout(900); }
      await page.click(`[data-q="${a.answer}"]`);
    },
  },
  tariffs: {
    enter: async (a) => {
      for (let i = 0; i < 40; i += 1) {
        await page.waitForSelector('[data-tl-enter]:not([disabled])', { timeout: 120000 }).catch(() => null);
        if (Number(await page.getAttribute('[data-tl-scene]', 'data-tl-entries')) >= Number(a.upto)) break;
        if (!(await page.$('[data-tl-enter]'))) break;
        await page.click('[data-tl-enter]');
        await page.waitForTimeout(350);
      }
    },
    pick: async (a) => {
      await page.waitForSelector('[data-tl-pick]', { timeout: 120000 });
      await page.click(`[data-tl-pick="${Number(a.answer) - 1}"]`);
      await page.waitForTimeout(1200);
      await shot('pick-wrong');
      await page.click(`[data-tl-pick="${a.answer}"]`);
    },
  },
};

Object.assign(ACTS, {
  pond: {
    goto: async (a) => {
      await page.waitForSelector(`[data-tl-cal-day="${a.day}"]:not([disabled])`, { timeout: 120000 });
      await page.click(`[data-tl-cal-day="${Number(a.day) + 1}"]`);
      await page.waitForTimeout(4200);
      await shot('pond-goto-wrong');
      await page.click(`[data-tl-cal-day="${a.day}"]`);
    },
    walk: async (a) => {
      const sel = a.dir === 'back' ? '[data-tl-earlier]' : '[data-tl-later]';
      for (let i = 0; i < 2; i += 1) {
        await page.waitForSelector(`${sel}:not([disabled])`, { timeout: 120000 });
        await page.click(sel);
        await page.waitForTimeout(5000);
      }
    },
  },
});

const tieMembers = async (x, y) => { await page.click(`[data-tl-member="${x}"]`); await page.click(`[data-tl-member="${y}"]`); await page.waitForTimeout(500); };
Object.assign(ACTS, {
  circle: {
    grow: async (a) => {
      await page.waitForSelector('[data-tl-mode="grow"]', { timeout: 120000 });
      for (let m = Number(a.from) + 1; m <= Number(a.to); m += 1) {
        await page.waitForSelector('[data-tl-grow]:not([disabled])', { timeout: 60000 });
        await page.click('[data-tl-grow]');
        await page.waitForTimeout(900);
        if (m === 3) { await tieMembers(1, 2); await page.waitForTimeout(2500); await shot('circle-twice'); }
        for (let k = 1; k < m; k += 1) await tieMembers(m, k);
      }
    },
    ends: async () => {
      await page.waitForSelector('[data-tl-mode="ends"]', { timeout: 120000 });
      await page.waitForTimeout(1500);
      const hit = page.locator('[data-tl-string] .tlp-ci-hit').first();
      const box = await hit.boundingBox();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    },
    tie: async (a) => {
      await page.waitForSelector('[data-tl-mode="tie"]', { timeout: 120000 });
      for (let k = 1; k < Number(a.m); k += 1) await tieMembers(a.m, k);
    },
  },
});

Object.assign(ACTS, {
  shore: {
    cranes: async () => { await page.waitForSelector('[data-tl-press="cranes"]:not([disabled])', { timeout: 120000 }); await page.click('[data-tl-press="cranes"]'); },
    change: async () => {
      const crane = '[data-tl-scene="shore"] [data-tl-animal][data-tl-kind="c"]';
      await page.waitForSelector(crane, { timeout: 120000 });
      await page.locator(crane).first().click();
    },
    count: async () => { await page.waitForSelector('[data-tl-press="count"]:not([disabled])', { timeout: 120000 }); await page.click('[data-tl-press="count"]'); await page.waitForTimeout(3600); },
  },
});

const center = (b) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
const dragFromTo = async (from, to) => {
  await page.mouse.move(from.x, from.y); await page.mouse.down();
  for (let i = 1; i <= 12; i += 1) { await page.mouse.move(from.x + ((to.x - from.x) * i) / 12, from.y + ((to.y - from.y) * i) / 12); await page.waitForTimeout(30); }
  await page.mouse.up();
};
const idle = (sel) => page.waitForFunction((q) => document.querySelector(q)?.getAttribute('data-tl-busy') === '0', sel, { timeout: 30000 });
let chocolateFirst = null;
Object.assign(ACTS, {
  fence: {
    // the press beat before it is his gesture; the run plays by itself and ends on the flagged gap
    run: async () => { await page.waitForSelector('[data-tl-gap="1"]', { timeout: 120000 }); },
    build: async (a) => {
      await page.waitForSelector('[data-tl-scene="fence"][data-tl-mode="build"] [data-tl-done]', { timeout: 120000 });
      await page.click('[data-tl-done]'); await page.waitForTimeout(2500); await shot('fence-short');
      for (let i = 0; i <= Number(a.intervals); i += 1) { await page.click(`[data-tl-spot="${i}"]`); await page.waitForTimeout(350); }
      await page.click('[data-tl-done]');
    },
    lone: async () => {
      // the graduations stay from the last fence: wait until the scene waits for the lone post
      await page.waitForSelector('[data-tl-scene="fence"][data-tl-mode="lone"] [data-tl-spot="2"]', { timeout: 120000 });
      await page.click('[data-tl-spot="2"]'); await page.waitForTimeout(2500);
      await page.click('[data-tl-spot="0"]');
    },
    loop: async () => {
      await page.waitForSelector('[data-tl-scene="fence"][data-tl-shape="loop"]', { timeout: 120000 });
      for (let i = 0; i <= 5; i += 1) { await page.click(`[data-tl-spot="${i}"]`); await page.waitForTimeout(350); }
      await page.click('[data-tl-done]');
    },
  },
  stairs: {
    build: async (a) => {
      for (let k = 1; k <= Number(a.upto ?? a.to ?? 5); k += 1) { await page.waitForSelector(`[data-tl-step="${k}"]`, { timeout: 120000 }); await page.click(`[data-tl-step="${k}"]`); await page.waitForTimeout(1400); }
    },
    cut: async () => {
      await page.waitForSelector('[data-tl-knife]', { timeout: 120000 });
      const k = await page.locator('[data-tl-knife]').boundingBox();
      await dragFromTo(center(k), { x: center(k).x + 40, y: center(k).y - 10 }); await page.waitForTimeout(2500); await shot('stairs-cut-miss');
      const k2 = await page.locator('[data-tl-knife]').boundingBox(); const e = await page.locator('[data-tl-cut-end]').boundingBox();
      await dragFromTo(center(k2), center(e));
    },
    fit: async () => {
      await page.waitForSelector('[data-tl-flip]', { timeout: 120000 });
      await page.click('[data-tl-flip]'); await page.waitForTimeout(1200);
      const t = await page.locator('[data-tl-twin]').boundingBox(); const g = await page.locator('[data-tl-fit-target]').boundingBox();
      await dragFromTo(center(t), { x: center(t).x + g.x - t.x, y: center(t).y + g.y - t.y });
    },
  },
  ferry: {
    cross: async (a) => {
      await idle('[data-tl-scene="ferry"]');
      if (a.want && a.want !== 'none') await page.click(`[data-tl-scene="ferry"] [data-tl-thing="${a.want}"]`);
      await page.click('[data-tl-go]'); await page.waitForTimeout(1500); await idle('[data-tl-scene="ferry"]');
    },
    free: async () => {
      for (const want of ['grain', null, 'poule']) {
        await idle('[data-tl-scene="ferry"]');
        if (want) await page.click(`[data-tl-scene="ferry"] [data-tl-thing="${want}"]`);
        await page.click('[data-tl-go]'); await page.waitForTimeout(1500);
      }
    },
  },
  chocolate: {
    split: async (a) => {
      await page.waitForSelector('[data-tl-scene="chocolate"] [data-tl-groove]', { timeout: 120000 });
      if (a.other && chocolateFirst) {
        await page.locator(`[data-tl-scene="chocolate"] [data-tl-groove="${chocolateFirst}"]`).first().dispatchEvent('click'); await page.waitForTimeout(3000); await shot('chocolate-same');
      }
      let first = null;
      for (let i = 0; i < 40; i += 1) {
        if ((await page.getAttribute('[data-tl-scene="chocolate"]', 'data-tl-whole')) === '1') break;
        const grooves = await ids('[data-tl-scene="chocolate"] [data-tl-groove]', 'data-tl-groove');
        const g = a.other ? grooves.find((x) => x !== chocolateFirst) ?? grooves[0] : grooves[0];
        if (!g) break;
        first ??= g;
        await page.locator(`[data-tl-scene="chocolate"] [data-tl-groove="${g}"]`).first().dispatchEvent('click'); await page.waitForTimeout(700);
      }
      if (!a.other) chocolateFirst = first;
    },
    breaks: async (a) => {
      for (let i = 0; i < Number(a.count ?? 3); i += 1) {
        await page.waitForSelector('[data-tl-scene="chocolate"] [data-tl-groove]', { timeout: 120000 });
        await page.locator('[data-tl-scene="chocolate"] [data-tl-groove]').first().dispatchEvent('click'); await page.waitForTimeout(800);
      }
    },
  },
  scale: {
    weigh: async (a) => {
      await page.waitForSelector('[data-tl-scene="scale"] [data-tl-ball]', { timeout: 120000 });
      for (let round = 0; round < 6; round += 1) {
        if (await page.getAttribute('[data-tl-scene="scale"]', 'data-tl-found')) break;
        const sus = await ids('[data-tl-scene="scale"] [data-tl-ball][data-tl-suspect="1"]', 'data-tl-ball');
        if (sus.length <= 1) break;
        if (await page.$('[data-tl-clear]:not([disabled])')) await page.click('[data-tl-clear]');
        const side = a.plan === 'thirds' ? Math.ceil(sus.length / 3) : Math.floor(sus.length / 2);
        for (const b of sus.slice(0, side)) { await page.click(`[data-tl-ball="${b}"]`); await page.waitForTimeout(120); }
        for (const b of sus.slice(side, 2 * side)) { await page.click(`[data-tl-ball="${b}"]`); await page.click(`[data-tl-ball="${b}"]`); await page.waitForTimeout(120); }
        await page.click('[data-tl-weigh]'); await page.waitForTimeout(3000);
      }
    },
    once: async () => {
      await page.waitForSelector('[data-tl-scene="scale"] [data-tl-ball]', { timeout: 120000 });
      for (const b of [1, 2, 3]) await page.click(`[data-tl-ball="${b}"]`);
      for (const b of [4, 5, 6]) { await page.click(`[data-tl-ball="${b}"]`); await page.click(`[data-tl-ball="${b}"]`); }
      await page.click('[data-tl-weigh]');
    },
  },
});

Object.assign(ACTS, {
  bars: {
    build: async (a) => {
      await page.waitForSelector('[data-tl-ready]', { timeout: 120000 });
      await page.click('[data-tl-ready]'); await page.waitForTimeout(2500); await shot('bars-build-low');
      for (let i = 0; i < 12 && Number(await page.getAttribute('[data-tl-scene="bars"]', 'data-tl-lina')) < Number(a.answer); i += 1) { await page.click('[data-tl-plus]'); await page.waitForTimeout(300); }
      await page.click('[data-tl-ready]');
    },
    give: async (a) => {
      await page.waitForSelector(`[data-tl-piece="${a.answer}"]`, { timeout: 120000 });
      if ((a.pieces ?? []).includes('half') && a.answer !== 'half') {
        await page.click('[data-tl-piece="half"]'); await page.click('[data-tl-drop="tom"]'); await page.waitForTimeout(3000); await shot('bars-give-low');
      }
      await page.click(`[data-tl-piece="${a.answer}"]`); await page.click('[data-tl-drop="tom"]');
    },
    pour: async () => {
      await page.waitForSelector('[data-tl-pour="tom"]', { timeout: 120000 });
      await page.click('[data-tl-pour="tom"]'); await page.waitForTimeout(1500); await page.click('[data-tl-pour="lina"]');
    },
  },
});

const binom = (n, k) => { let v = 1; for (let i = 1; i <= k; i += 1) v = (v * (n - k + i)) / i; return Math.round(v); };
const streetsSize = async () => {
  const xs = await ids('[data-tl-scene="streets"] [data-tl-cross]', 'data-tl-cross');
  const pts = xs.map((x) => x.split(',').map(Number));
  return { c: Math.max(...pts.map((p) => p[0])), r: Math.max(...pts.map((p) => p[1])) };
};
const squareTile = async (v, target) => {
  const t = await page.locator(`[data-tl-scene="square"] [data-tl-tile="${v}"]`).first().boundingBox();
  const g = await page.locator(target).first().boundingBox();
  await dragFromTo(center(t), center(g)); await page.waitForTimeout(600);
};
const squareA = async () => Math.min(...(await ids('[data-tl-scene="square"] [data-tl-tile]', 'data-tl-tile')).map(Number));
Object.assign(ACTS, {
  streets: {
    trace: async (a) => {
      await page.waitForSelector('[data-tl-scene="streets"] [data-tl-cross]', { timeout: 120000 });
      const { c, r } = await streetsSize();
      const words = [];
      for (let bits = 0; bits < 2 ** (c + r); bits += 1) { const w = [...Array(c + r)].map((_, i) => ((bits >> i) & 1 ? 'N' : 'E')); if (w.filter((x) => x === 'N').length === r) words.push(w); }
      for (const w of words.slice(0, Number(a.count ?? 3))) {
        let x = 0; let y = 0;
        for (const step of w) { if (step === 'E') x += 1; else y += 1; await page.click(`[data-tl-scene="streets"] [data-tl-cross="${x},${y}"]`); await page.waitForTimeout(200); }
        await page.waitForTimeout(1500);
      }
    },
    spot: async () => {
      await page.waitForSelector('[data-tl-thumb][data-tl-twice="0"]', { timeout: 120000 });
      await page.locator('[data-tl-thumb][data-tl-twice="0"]').first().click(); await page.waitForTimeout(2500);
      await page.locator('[data-tl-thumb][data-tl-twice="1"]').first().click();
    },
    fill: async () => {
      // the scene opens only the badges of `which` (the crossings are drawn only while he traces): fill every open one
      await page.waitForSelector('[data-tl-scene="streets"] input[data-tl-badge]', { timeout: 120000 });
      for (let guard = 0; guard < 40; guard += 1) {
        const open = await ids('[data-tl-scene="streets"] input[data-tl-badge]', 'data-tl-badge');
        if (!open.length) break;
        const [i, j] = open[0].split(',').map(Number);
        const sel = `[data-tl-scene="streets"] input[data-tl-badge="${open[0]}"]`;
        await page.fill(sel, String(binom(i + j, i))); await page.press(sel, 'Enter'); await page.waitForTimeout(500);
      }
    },
  },
  square: {
    pair: async () => {
      await page.waitForSelector('[data-tl-scene="square"] [data-tl-tile]', { timeout: 120000 });
      const a = await squareA();
      await page.click(`[data-tl-scene="square"] [data-tl-tile="${a}"]`); await page.click(`[data-tl-scene="square"] [data-tl-tile="${a + 1}"]`); await page.waitForTimeout(2500); await shot('square-pair-wrong');
      for (let k = 0; k < 4; k += 1) { await page.click(`[data-tl-scene="square"] [data-tl-tile="${a + k}"]`); await page.click(`[data-tl-scene="square"] [data-tl-tile="${a + 8 - k}"]`); await page.waitForTimeout(700); }
    },
    place: async (b) => { await page.waitForSelector('[data-tl-scene="square"] [data-tl-tile]', { timeout: 120000 }); await squareTile(b.answer, `[data-tl-scene="square"] [data-tl-cell="${b.cell ?? 4}"]`); },
    oppose: async (b) => { await page.waitForSelector('[data-tl-scene="square"] [data-tl-tile]', { timeout: 120000 }); await squareTile(b.tile, '[data-tl-scene="square"] [data-tl-cell="3"]'); },
    complete: async () => {
      await page.waitForSelector('[data-tl-scene="square"] [data-tl-cell="0"]', { timeout: 120000 });
      const a = await squareA();
      const L = [4, 9, 2, 3, 5, 7, 8, 1, 6].map((x) => x + a - 1);
      for (let i = 0; i < 9; i += 1) {
        const at = await page.getAttribute(`[data-tl-scene="square"] [data-tl-tile="${L[i]}"]`, 'data-tl-at');
        if (at === `cell-${i}`) continue;
        await squareTile(L[i], `[data-tl-scene="square"] [data-tl-cell="${i}"]`);
      }
    },
  },
});

/** « La note qui manque »: columns of blocks levelled by clicks, a tick of the ruler, a typed mark. */
const MK = '[data-tl-scene="marks"]';
const mkClicks = async (cols, wait = 350) => { for (const c of cols) { await page.click(`${MK} [data-tl-col="${c}"]`); await page.waitForTimeout(wait); } };
Object.assign(ACTS, {
  marks: {
    level: async () => {
      await page.waitForSelector(`${MK}[data-tl-mode="level"]`, { timeout: 120000 });
      await mkClicks([1, 0]); await page.waitForTimeout(1500); await shot('marks-uphill'); await mkClicks([1]);
      await mkClicks([0, 1, 1, 1, 1, 0, 3, 1, 2, 2, 2]);
    },
    target: async (a) => {
      await page.waitForSelector(`${MK}[data-tl-mode="target"]`, { timeout: 120000 });
      await page.click(`${MK} [data-tl-tick="${Number(a.answer) - 2}"]`); await page.waitForTimeout(1500); await shot('marks-target-wrong');
      await page.click(`${MK} [data-tl-tick="${a.answer}"]`);
    },
    mark: async (a) => {
      await page.waitForSelector(`${MK}[data-tl-mode="mark"] [data-tl-mark-in]`, { timeout: 120000 });
      await type(`${MK} [data-tl-mark-in]`, Number(a.answer) + 1); await page.click(`${MK} [data-tl-mark-go]`); await page.waitForTimeout(1800); await shot('marks-mark-wrong');
      await type(`${MK} [data-tl-mark-in]`, a.answer); await page.click(`${MK} [data-tl-mark-go]`);
    },
  },
});

/** « L’ombre du grand peuplier »: tapes on the shadows, the sun moved, the stick planted, the triangle grown. */
const SW = '[data-tl-scene="shadow"]';
Object.assign(ACTS, {
  shadow: {
    tape: async () => {
      await page.waitForSelector(`${SW} [data-tl-tape="tree-shadow"]`, { timeout: 120000 });
      await page.click(`${SW} [data-tl-tape="tree"]`, { force: true }); await page.waitForTimeout(1500); await shot('shadow-tape-wrong');
      await page.click(`${SW} [data-tl-tape="tree-shadow"]`, { force: true }); await page.waitForTimeout(900);
      await page.click(`${SW} [data-tl-tape="stick-shadow"]`, { force: true });
    },
    sun: async () => {
      await page.waitForSelector(`${SW} [data-tl-sun="1"]`, { timeout: 120000 });
      await page.click(`${SW} [data-tl-sun="1"]`); await page.waitForTimeout(2500);
      await page.click(`${SW} [data-tl-sun="2"]`); await page.waitForTimeout(2500);
    },
    plant: async (a) => {
      await page.waitForSelector(`${SW} [data-tl-spot="${a.answer}"]`, { timeout: 120000 });
      await page.click(`${SW} [data-tl-spot="${Number(a.answer) - 2}"]`, { force: true }); await page.waitForTimeout(1800); await shot('shadow-plant-wrong');
      await page.click(`${SW} [data-tl-spot="${a.answer}"]`, { force: true });
    },
    grow: async (a) => {
      await page.waitForSelector(`${SW} [data-tl-factor="${a.answer}"]`, { timeout: 120000 });
      await page.click(`${SW} [data-tl-factor="2"]`); await page.waitForTimeout(1800); await shot('shadow-grow-wrong');
      await page.click(`${SW} [data-tl-factor="${a.answer}"]`);
    },
  },
});

/** « L’escargot dans le puits »: the days run by themselves; a height touched on the well's ruler. */
const WL = '[data-tl-scene="well"]';
Object.assign(ACTS, {
  well: {
    run: async () => {},
    pick: async (a) => {
      await page.waitForSelector(`${WL} [data-tl-tick="${a.answer}"]`, { state: 'attached', timeout: 120000 });
      const ticks = (await ids(`${WL} [data-tl-tick]`, 'data-tl-tick')).map(Number);
      const wrong = ticks.find((h) => h === Number(a.answer) - 1) ?? ticks.find((h) => h !== Number(a.answer));
      if (wrong != null) { await page.click(`${WL} [data-tl-tick="${wrong}"]`, { force: true }); await page.waitForTimeout(6000); await shot('well-pick-wrong'); }
      await page.waitForFunction((sel) => !!document.querySelector(sel), `${WL} .tick.can`, { timeout: 60000 }).catch(() => null);
      await page.click(`${WL} [data-tl-tick="${a.answer}"]`, { force: true });
    },
  },
});

/** « L’échelle du peintre »: a side or a corner touched, the ladder's foot slid to a mark. */
const LD = '[data-tl-scene="ladder"]';
Object.assign(ACTS, {
  ladder: {
    touch: async (a) => {
      // a side is a straight <line>: its box is flat, so Playwright calls it hidden — wait for it attached, click forced
      await page.waitForSelector(`${LD} [data-tl-touch="${a.answer}"]`, { state: 'attached', timeout: 120000 });
      const wrong = ['foot', 'top'].includes(a.answer) ? (a.answer === 'foot' ? 'top' : 'foot') : 'wall';
      await page.click(`${LD} [data-tl-touch="${wrong}"]`, { force: true }); await page.waitForTimeout(1800); await shot(`ladder-touch-${a.answer}-wrong`);
      await page.click(`${LD} [data-tl-touch="${a.answer}"]`, { force: true });
    },
    foot: async (a) => {
      await page.waitForSelector(`${LD} button[data-tl-foot="${a.answer}"]`, { timeout: 120000 });
      const wrong = (a.marks ?? []).find((m) => Number(m) !== Number(a.answer));
      if (wrong !== undefined) { await page.click(`${LD} button[data-tl-foot="${wrong}"]`); await page.waitForTimeout(1800); await shot('ladder-foot-wrong'); }
      await page.click(`${LD} button[data-tl-foot="${a.answer}"]`); await page.waitForTimeout(600);
    },
  },
});

/** « Le concert du collège »: a block of seats switched by a typed count, the whole hall at one price, seats one by one. */
const HL = '[data-tl-scene="hall"]';
const hallIdle = () => page.waitForSelector(`${HL}[data-tl-busy="0"]`, { timeout: 60000 });
Object.assign(ACTS, {
  hall: {
    block: async (a) => {
      await page.waitForSelector(`${HL} [data-tl-hall-in]`, { timeout: 120000 }); await hallIdle();
      await type(`${HL} [data-tl-hall-in]`, Number(a.answer) - 1); await page.click(`${HL} [data-tl-hall-go]`); await page.waitForTimeout(1800); await hallIdle(); await shot('hall-block-wrong');
      await type(`${HL} [data-tl-hall-in]`, a.answer); await page.click(`${HL} [data-tl-hall-go]`);
    },
    all: async (a) => {
      await page.waitForSelector(`${HL} [data-tl-all="${a.answer}"]`, { timeout: 120000 }); await hallIdle();
      await page.click(`${HL} [data-tl-all="${a.answer === 'low' ? 'high' : 'low'}"]`); await page.waitForTimeout(1800); await shot('hall-all-wrong');
      await hallIdle(); await page.click(`${HL} [data-tl-all="${a.answer}"]`);
    },
    one: async (a) => {
      await page.waitForSelector(`${HL} [data-tl-seat][data-tl-price="low"]`, { timeout: 120000 }); await hallIdle();
      const seat = `${HL} [data-tl-seat][data-tl-price="low"]`;
      await page.locator(seat).first().click(); await page.waitForTimeout(900);
      await page.locator(`${HL} [data-tl-seat][data-tl-price="high"]`).first().click(); await page.waitForTimeout(1500); await shot('hall-one-again');
      for (let k = 1; k < (a.count ?? 3); k += 1) { await page.locator(seat).first().click(); await page.waitForTimeout(900); }
    },
  },
});

/** « Les soldes du skate-shop »: rows / columns of a bar of 100 squares cut, a coefficient typed. */
const DC = '[data-tl-scene="tags"]';
const dcNums = async () => ({ first: Number(await page.getAttribute(DC, 'data-tl-first')), p: Number(await page.getAttribute(DC, 'data-tl-second')) });
const dcCut = async (sel, count, from = 0, step = 1) => { for (let k = 0; k < count; k += 1) await page.click(`${DC} [${sel}="${from + k * step}"]`); };
const dcGo = async () => { await page.click(`${DC} [data-tl-cut-go]`); await page.waitForTimeout(1800); };
Object.assign(ACTS, {
  tags: {
    added: async () => {
      await page.waitForSelector(`${DC}[data-tl-mode="added"] [data-tl-row="0"]`, { timeout: 120000 });
      const { first, p } = await dcNums();
      await dcCut('data-tl-row', 1); await dcGo(); await shot('tags-added-wrong');
      await dcCut('data-tl-row', (first + p) / 10 - 1, 1); await dcGo();
    },
    first: async () => {
      await page.waitForSelector(`${DC}[data-tl-mode="first"] [data-tl-row="0"]`, { timeout: 120000 });
      const { first } = await dcNums();
      await dcCut('data-tl-row', 1); await dcGo(); await shot('tags-first-wrong');
      await dcCut('data-tl-row', first / 10 - 1, 1); await dcGo();
    },
    second: async () => {
      await page.waitForSelector(`${DC}[data-tl-mode="second"] [data-tl-colcut="9"]`, { timeout: 120000 });
      const { p } = await dcNums();
      await dcCut('data-tl-colcut', p / 10 + 1, 9, -1); await dcGo(); await shot('tags-second-wrong');
      await page.click(`${DC} [data-tl-colcut="${9 - p / 10}"]`); await dcGo();
    },
    coef: async (a) => {
      await page.waitForSelector(`${DC} [data-tl-coef-in]`, { timeout: 120000 });
      const { first, p } = await dcNums();
      const c = { first: (100 - first) / 100, second: (100 - p) / 100, total: ((100 - first) * (100 - p)) / 10000 }[a.step];
      await type(`${DC} [data-tl-coef-in]`, '0,5'); await page.click(`${DC} [data-tl-coef-go]`); await page.waitForTimeout(1800); await shot(`tags-coef-${a.step}-wrong`);
      await type(`${DC} [data-tl-coef-in]`, String(c).replace('.', ',')); await page.click(`${DC} [data-tl-coef-go]`);
    },
  },
});

/** Small helpers for the families whose gesture is « touch this, then touch that ». */
const ids = (sel, attr) => page.$$eval(sel, (els, a) => els.map((e) => e.getAttribute(a)), attr);
const two = async (first, second, wait = 450) => { await page.click(first); await page.click(second); await page.waitForTimeout(wait); };
const list = (x) => (Array.isArray(x) ? x : [x]);
Object.assign(ACTS, {
  board: {
    tie: async (a) => {
      // the cards are on the board from the presentation: wait until the scene WAITS for the tie
      await page.waitForSelector('[data-tl-scene="board"][data-tl-mode="tie"]', { timeout: 120000 });
      await page.waitForTimeout(600);
      const all = await ids('[data-tl-card]', 'data-tl-card');
      const useless = all.filter((c) => !a.good.includes(c));
      // a refused card goes to the drawer: tapped (still in his hand after the refusal), then the drawer tapped
      const toDrawer = async (c) => {
        if (await page.$(`[data-tl-in-drawer="${c}"]`)) return;
        if ((await page.getAttribute(`[data-tl-card="${c}"]`, 'data-tl-state').catch(() => null)) !== 'refused') await page.click(`[data-tl-card="${c}"]`);
        await page.click('[data-tl-drawer]'); await page.waitForTimeout(700);
        if (!(await page.$(`[data-tl-in-drawer="${c}"]`))) { await page.click(`[data-tl-card="${c}"]`); await page.waitForTimeout(700); }
      };
      if (useless[0]) { await two(`[data-tl-card="${useless[0]}"]`, '[data-tl-goal]', 1200); await shot('tie-refused'); await toDrawer(useless[0]); }
      for (const c of a.good) await two(`[data-tl-card="${c}"]`, '[data-tl-goal]', 700);
      for (const c of useless.slice(1)) { await two(`[data-tl-card="${c}"]`, '[data-tl-goal]', 900); await toDrawer(c); }
      await shot('tie-done');
    },
    tool: async (a) => {
      await page.waitForSelector(`[data-tl-scene="board"][data-tl-mode="tool"] [data-tl-tool="${a.answer}"]`, { timeout: 120000 });
      const bad = (await ids('[data-tl-tool]', 'data-tl-tool')).find((t) => t !== a.answer);
      if (bad) await two(`[data-tl-tool="${bad}"]`, '[data-tl-goal]', 1200);
      await two(`[data-tl-tool="${a.answer}"]`, '[data-tl-goal]');
    },
    sort: async (a) => {
      await page.waitForSelector('[data-tl-tray-box]', { timeout: 120000 });
      const [first, kind] = Object.entries(a.trays)[0];
      const other = (await ids('[data-tl-tray-box]', 'data-tl-tray-box')).find((k) => k !== kind);
      await two(`[data-tl-card="${first}"]`, `[data-tl-tray-box="${other}"]`, 1200);
      await shot('sort-wrong');
      for (const [c, k] of Object.entries(a.trays)) await two(`[data-tl-card="${c}"]`, `[data-tl-tray-box="${k}"]`, 700);
    },
    nearest: async (a) => {
      await page.waitForSelector(`[data-tl-card="${a.answer}"]`, { timeout: 120000 });
      await page.waitForTimeout(800);
      const bad = (await ids('[data-tl-card]', 'data-tl-card')).find((c) => c !== a.answer);
      if (bad) { await page.click(`[data-tl-card="${bad}"]`); await page.waitForTimeout(1200); }
      await page.click(`[data-tl-card="${a.answer}"]`);
    },
  },
  target: {
    spot: async (a) => {
      const good = list(a.good);
      await page.waitForSelector(`[data-tl-mode="spot"] [data-tl-word="${good[0]}"]`, { timeout: 120000 });
      const bad = Object.keys(a.say ?? {}).find((k) => !good.includes(k) && k !== '*');
      if (bad && (await page.$(`[data-tl-word="${bad}"]`))) { await page.click(`[data-tl-word="${bad}"]`); await page.waitForTimeout(1200); }
      for (const g of good) await page.click(`[data-tl-word="${g}"]`);
    },
    flag: async (a) => {
      await page.waitForSelector(`[data-tl-mode="flag"] [data-tl-goal="${a.answer}"]`, { timeout: 120000 });
      const bad = (await ids('[data-tl-goal]', 'data-tl-goal')).find((g) => g !== a.answer);
      // The flag waves while it can be taken (an endless animation): Playwright never finds it « stable », a hand does.
      const flagTo = async (goal, wait = 450) => { await page.click('[data-tl-flag]', { force: true }); await page.click(`[data-tl-goal="${goal}"]`); await page.waitForTimeout(wait); };
      if (bad) { await flagTo(bad, 2600); await shot('flag-missed'); }
      await page.waitForSelector('[data-tl-flag]', { timeout: 10000 });
      await flagTo(a.answer);
    },
    path: async () => {
      await page.waitForSelector('[data-tl-mode="path"] [data-tl-stone]', { timeout: 120000 });
      const stones = await ids('[data-tl-stone]', 'data-tl-stone');
      for (const n of stones) {
        for (const c of await ids('[data-tl-card]', 'data-tl-card')) {
          if (await page.getAttribute(`[data-tl-stone="${n}"]`, 'data-tl-holds')) break;
          if (await page.$$eval('[data-tl-stone]', (els, k) => els.some((e) => e.dataset.tlHolds === k), c)) continue;
          await two(`[data-tl-card="${c}"]`, `[data-tl-stone="${n}"]`, 900);
        }
      }
    },
  },
  pattern: {
    build: async (a) => {
      await page.waitForSelector(`[data-tl-mode="build"] [data-tl-panel="${a.n}"] [data-tl-slot]`, { timeout: 120000 });
      if (a.say?.miss && (await page.$('[data-tl-tray]'))) { await two('[data-tl-tray]', `[data-tl-panel="${a.n}"] > b`, 1000).catch(() => null); }
      for (let i = 0; i < 60; i += 1) {
        const slot = await page.$(`[data-tl-panel="${a.n}"] [data-tl-slot]`);
        if (!slot) break;
        // An odd number's place is an L (an « équerre »): the centre of its box is the corner OUTSIDE it, so the click
        // is given to the place itself, as a finger on one of its dashed squares gives it.
        await slot.dispatchEvent('click');
        await page.waitForTimeout(260);
      }
    },
    grow: async (a) => {
      for (let i = 0; i < 12; i += 1) {
        await page.waitForSelector('[data-tl-grow]:not([disabled])', { timeout: 120000 }).catch(() => null);
        if (await page.$(`[data-tl-panel="${a.upto}"]`)) break;
        await page.click('[data-tl-grow]');
        await page.waitForTimeout(900);
      }
    },
    mark: async (a) => {
      await page.waitForSelector(`[data-tl-mode="mark"] [data-tl-panel="${a.n}"] [data-tl-piece][data-tl-new="1"]`, { timeout: 120000 });
      const old = await page.$(`[data-tl-panel="${a.n}"] [data-tl-piece][data-tl-new="0"]`);
      if (old) { await old.click({ force: true }); await page.waitForTimeout(1200); await shot('mark-old'); }
      await page.locator(`[data-tl-panel="${a.n}"] [data-tl-piece][data-tl-new="1"]`).first().click({ force: true });
    },
    order: async () => {
      await page.waitForSelector('[data-tl-mode="order"] [data-tl-card]', { timeout: 120000 });
      const cards = await ids('[data-tl-card]', 'data-tl-card');
      const other = cards.find((c) => c !== cards[0]);
      await two(`[data-tl-card="${cards[0]}"]`, `[data-tl-cell="${other}"]`, 1200);
      for (const c of cards) await two(`[data-tl-card="${c}"]`, `[data-tl-cell="${c}"]`, 600);
    },
    try: async (a) => {
      await page.waitForSelector(`[data-tl-mode="try"] [data-tl-cell="${a.cells[0]}"]`, { timeout: 120000 });
      for (const c of a.cells) { await page.click(`[data-tl-cell="${c}"]`); await page.waitForTimeout(900); }
    },
  },
  testbench: {
    feed: async (a) => {
      const good = list(a.good);
      await page.waitForSelector(`[data-tl-mode="feed"] [data-tl-dock="${good[0]}"]`, { timeout: 120000 });
      const bad = (await ids('[data-tl-dock]', 'data-tl-dock')).find((d) => !good.includes(d) && a.say?.[d]);
      if (bad) { await page.click(`[data-tl-dock="${bad}"]`); await page.waitForTimeout(1200); }
      await page.click(`[data-tl-dock="${good[0]}"]`);
    },
    swap: async (a) => {
      await page.waitForSelector('[data-tl-mode="swap"] [data-tl-x]', { timeout: 120000 });
      const values = a.at !== undefined ? [12, a.at] : a.until === 'differ' ? [0, 1, 2] : [1, 1, 2, 3, 4, 5];
      for (const v of values) {
        if ((await page.getAttribute('[data-tl-scene]', 'data-tl-mode')) !== 'swap') break;
        await type('[data-tl-x]', v);
        await page.click('[data-tl-test]');
        await page.waitForTimeout(1900);
      }
      await shot('swap');
    },
    place: async () => {
      await page.waitForSelector('[data-tl-mode="place"] [data-tl-ruler]', { timeout: 120000 });
      // a wrong tap leaves his mark where it fell (« trop à gauche ») and waits again: tap on, until the value lands
      const mode = () => page.getAttribute('[data-tl-scene]', 'data-tl-mode');
      for (let k = 1; k < 80; k += 1) {
        // while a wrong mark is shown the mode leaves « place » and taps are not read: wait for it to come back;
        // done only if it stays away
        let back = (await mode()) === 'place';
        for (let w = 0; !back && w < 12; w += 1) { await page.waitForTimeout(500); back = (await mode()) === 'place'; }
        if (!back) break;
        // measured before each tap: a card still sliding in moves the ruler
        const r = await page.locator('[data-tl-ruler]').boundingBox();
        await page.mouse.click(r.x + (r.width * k) / 80, r.y + r.height / 2);
        await page.waitForTimeout(450);
      }
      await shot('place');
    },
    read: async (a) => {
      await page.waitForSelector(`[data-tl-mode="read"] [data-tl-chip="${a.good}"]`, { timeout: 120000 });
      const bad = (await ids('[data-tl-chip]', 'data-tl-chip')).find((c) => c !== a.good);
      if (bad) { await page.click(`[data-tl-chip="${bad}"]`); await page.waitForTimeout(1200); }
      await page.click(`[data-tl-chip="${a.good}"]`);
    },
    stamp: async (a) => {
      await page.waitForSelector(`[data-tl-mode="stamp"] [data-tl-stamp="${a.answer}"]`, { timeout: 120000 });
      const bad = a.answer === 'holds' ? 'breaks' : 'holds';
      await page.click(`[data-tl-stamp="${bad}"]`);
      await page.waitForTimeout(1200);
      await page.click(`[data-tl-stamp="${a.answer}"]`);
      await page.waitForTimeout(600);
      await shot('stamp');
    },
  },
  phrasebook: {
    cut: async () => {
      await page.waitForSelector('[data-tl-mode="cut"] [data-tl-gap]', { timeout: 120000 });
      const gaps = await ids('[data-tl-gap]', 'data-tl-gap');
      const bad = gaps.find((g) => !g.endsWith('.end'));
      if (bad) { await page.click(`[data-tl-gap="${bad}"]`); await page.waitForTimeout(1200); }
      for (const g of gaps.filter((x) => x.endsWith('.end'))) {
        if ((await page.getAttribute('[data-tl-scene]', 'data-tl-mode')) !== 'cut') break;
        if (await page.$(`[data-tl-gap="${g}"]`)) { await page.click(`[data-tl-gap="${g}"]`); await page.waitForTimeout(700); }
      }
    },
    build: async () => {
      await page.waitForSelector('[data-tl-mode="build"] [data-tl-slot]', { timeout: 120000 });
      for (const slot of await ids('[data-tl-slot]', 'data-tl-slot')) {
        for (const tile of await ids('[data-tl-tray] [data-tl-tile]', 'data-tl-tile')) {
          if ((await page.getAttribute('[data-tl-scene]', 'data-tl-locked')) === '1') return;
          if (!(await page.$(`[data-tl-tray] [data-tl-tile="${tile}"]`))) continue;
          await two(`[data-tl-tray] [data-tl-tile="${tile}"]`, `[data-tl-slot="${slot}"]`, 600);
          if (!(await page.$(`[data-tl-tray] [data-tl-tile="${tile}"]`))) break;
        }
      }
    },
    link: async () => {
      await page.waitForSelector('[data-tl-mode="link"] [data-tl-row]', { timeout: 120000 });
      for (const row of await ids('[data-tl-row]', 'data-tl-row')) {
        for (const tile of await ids('[data-tl-tile]', 'data-tl-tile')) {
          if ((await page.getAttribute(`[data-tl-row="${row}"]`, 'data-tl-linked')) === '1') break;
          if (!(await page.$(`[data-tl-tile="${tile}"]`))) continue;
          await two(`[data-tl-row="${row}"]`, `[data-tl-tile="${tile}"]`, 600);
        }
      }
    },
  },
});

const WAITS = ['next', 'press', 'choose', 'type', 'act'];
let wrongShownRight = false;
/** Answer every beat of a script that waits for him. `stopAt`: leave before that waiting beat (for the reload). */
async function play(beats, family, { label, stopAt = Infinity } = {}) {
  let waited = 0;
  for (const b of beats) {
    if ('card' in b) return 'card';
    const verb = WAITS.find((v) => v in b);
    if (!verb) continue;
    if (waited >= stopAt) return 'stopped';
    waited += 1;
    if (verb === 'next') { await zone('next'); await overflow(`${label} · next ${waited}`); await page.click('[data-tl-next]'); }
    if (verb === 'press') { await zone('press'); await shot(`${label}-press${waited}`); await overflow(`${label} · press ${waited}`); await page.click('[data-tl-press]'); }
    if (verb === 'choose') {
      await zone('choose');
      await shot(`${label}-choose${waited}`);
      await overflow(`${label} · choose ${waited}`);
      const count = await page.locator('[data-tl-option]').count();
      check(count === b.choose.length, `${label}: the ${b.choose.length} choices are offered`);
      for (let i = 0; i < count; i += 1) {
        if (await page.$('.tlp-opt.yes')) break;
        const o = page.locator(`[data-tl-option="${i}"]`);
        if (((await o.getAttribute('class').catch(() => '')) ?? '').includes('no')) continue;
        await o.click();
        await page.waitForTimeout(500);
        if (((await o.getAttribute('class').catch(() => '')) ?? '').includes('no') && (await page.$('.tlp-opt.yes'))) wrongShownRight = true;
      }
    }
    if (verb === 'type') {
      await zone('type');
      await page.waitForSelector('[data-tl-typed]', { timeout: 30000 });
      const wrong = b.type.wrongs?.[0]?.is ?? Number(b.type.answer) + 1;
      await type('[data-tl-typed]', wrong);
      await page.click('[data-tl-typed-check]');
      await page.waitForFunction(() => document.querySelector('[data-tl-zero-says]')?.classList.contains('bad'), null, { timeout: 15000 });
      await shot(`${label}-type${waited}-wrong`);
      await overflow(`${label} · type ${waited}`);
      await type('[data-tl-typed]', b.type.answer);
      await page.keyboard.press('Enter');
    }
    if (verb === 'act') {
      const gesture = ACTS[family]?.[b.act];
      if (!gesture) throw new Error(`no gesture for ${family}.${b.act}: add it to ACTS`);
      // a scene shows its hint in the zone once it WAITS for the gesture; its handles are often on screen before
      // (the last fence, the cards of the presentation): a tap then lands on the wrong step
      await zone('label', 60000).catch(() => null);
      try {
        await gesture(b.args ?? {});
      } catch (e) {
        await shot(`${label}-${b.act}-failed`);
        throw e;
      }
      await overflow(`${label} · ${b.act}`);
    }
  }
  return 'end';
}

if (LESSON) {
  const got = await (await api(`/lessons/${LESSON}`)).json();
  const lesson = got.lesson;
  if ((got.progress?.stage ?? 0) > 0) throw new Error('this student already began the lesson: use another account');
  const family = lesson.scene.family;
  console.log(`lesson ${LESSON} · ${lesson.stages.length} stages · ${Object.keys(lesson.lines).length} lines`);

  await page.goto(`${BASE}/espace/enigmes/methode/${LESSON}`);
  await page.waitForSelector('[data-tl-cover]', { timeout: 20000 });
  await shot('cover');
  await overflow('cover');
  check(!(await page.$('[data-tl-restart]')), 'a new student is not offered « recommencer »');
  await page.click('[data-tl-start]');
  await stageIs('play');
  const mid = Math.min(1, lesson.stages.length - 1);
  for (let s = 0; s < lesson.stages.length; s += 1) {
    await page.waitForSelector(`.tlp[data-tl-lesson-stage="${s}"]`, { timeout: 180000 });
    if (s === mid) {
      // leave in the middle of this stage, before its third waiting beat, and come back
      await play(lesson.stages[s].beats, family, { label: `s${s}`, stopAt: 2 });
      const waiting = lesson.stages[s].beats.filter((b) => WAITS.some((v) => v in b));
      const kind = waiting[2] ? WAITS.find((v) => v in waiting[2]) : null;
      if (kind && kind !== 'act') await zone(kind);
      else await page.waitForTimeout(6000);
      await shot('before-reload');
      await page.reload();
      await page.waitForSelector('[data-tl-cover]', { timeout: 20000 });
      check(Boolean(await page.$('[data-tl-restart]')), 'opened again: « reprendre » and « recommencer » are offered');
      await shot('cover-again');
      await page.click('[data-tl-start]');
      const back = await page.waitForSelector(`.tlp[data-tl-lesson-stage="${s}"]`, { timeout: 30000 }).then(() => true, () => false);
      if (!back) {
        await shot('reload-lost');
        const at = await page.evaluate(() => ({ stage: document.querySelector('.tlp')?.dataset.tlLessonStage, place: Object.entries(localStorage).filter(([k]) => /tl|think|place/i.test(k)) }));
        throw new Error(`after the reload he is not at stage ${s}: ${JSON.stringify(at)}`);
      }
      if (kind && kind !== 'act') check(await zone(kind, 20000).then(() => true, () => false), `after the reload he is at the same beat of stage ${s} (a « ${kind} »), without replaying it`);
      await page.waitForTimeout(1500);
      await shot('after-reload');
      await overflow('after the reload');
      let n = 0;
      const rest = lesson.stages[s].beats.filter((b) => { if (WAITS.some((v) => v in b)) { n += 1; return n > 2; } return 'card' in b; });
      await play(rest, family, { label: `s${s}b` });
    } else {
      const end = await play(lesson.stages[s].beats, family, { label: `s${s}` });
      if (end === 'card') break;
    }
  }
  await page.waitForSelector('[data-tl-won]', { timeout: 120000 });
  await page.waitForTimeout(900);
  await shot('card');
  await overflow('card');
  check((await page.textContent('[data-tl-won]')).includes(lesson.card.title), 'the lesson’s card is won');
  check([...clips.values()].every((s) => s === 200), `no clip was refused or missing (${clips.size} asked of ${Object.keys(lesson.lines).length} lines)`);
  const after = await (await api(`/lessons/${LESSON}`)).json();
  check(after.progress?.done === true, 'the server holds the lesson as done');
  // the map: a finished lesson opens any stage
  await page.reload();
  await page.waitForSelector('[data-tl-cover]', { timeout: 20000 });
  await page.click('[data-tl-restart]');
  await stageIs('play');
  await page.waitForSelector('[data-tl-rail-stage="2"]', { timeout: 20000 });
  await page.click('[data-tl-rail-stage="2"]');
  await page.waitForSelector('.tlp[data-tl-lesson-stage="2"]', { timeout: 20000 });
  await page.waitForTimeout(3000);
  await shot('map-stage-2');
  check(true, 'the rail opens a stage already reached');
} else {
  const before = (await (await api(`/challenges/${CHALLENGE}`)).json()).challenge;
  if (before.attempts.length) throw new Error(`this student already tried ${CHALLENGE}: use another account or a fresh database`);
  const v = before.voiced;
  const family = v.scene.family;
  // the right answer: from the content file, with the numbers this student was dealt
  const file = readdirSync(join(CONTENT, 'challenges')).find((f) => f.endsWith(`-${CHALLENGE}.json`));
  const raw = JSON.parse(readFileSync(join(CONTENT, 'challenges', file), 'utf8'));
  const vars = raw.params?.vars ?? {};
  const names = Object.keys(vars);
  const combos = names.reduce((acc, n) => acc.flatMap((c) => vars[n].map((x) => ({ ...c, [n]: x }))), [{}]);
  // {=calcul} first, as the server's Params::fillTemplate does (« ^ » is a power there), then {nom}
  const fill = (text, c) =>
    text
      .replace(/\{=([^{}]+)\}/g, (m, e) => {
        const js = e.replace(/[a-zA-Z_]\w*/g, (n) => (n in c ? `(${c[n]})` : n)).replace(/\^/g, '**');
        const v = Function(`return (${js});`)();
        return Number.isInteger(v) ? String(v) : m;
      })
      .replace(/\{([a-zA-Z_]\w*)\}/g, (m, n) => (n in c ? c[n] : m));
  const mine = combos.find((c) => fill(raw.statement, c) === before.statement);
  if (!mine) throw new Error('the numbers of this student were not found from the statement');
  const calc = (expr) => Function(`return (${fill(String(expr), mine)});`)();
  const answer = calc(raw.answer.value);
  const mistake = raw.mistakes?.[0] ? calc(raw.mistakes[0].value) : answer + 1;
  console.log(`challenge ${CHALLENGE} · numbers ${JSON.stringify(mine)} · copy ${v.search.copy?.length ?? 0} question(s)`);

  await page.goto(`${BASE}/espace/enigmes/${CHALLENGE}`);
  await page.waitForSelector('[data-tl-cover]', { timeout: 20000 });
  await shot('cover');
  await overflow('cover');
  await page.click('[data-tl-start]');
  await stageIs('present');
  await page.waitForTimeout(7000);
  await shot('presentation');
  await overflow('presentation');
  await stageIs('search', 240000);
  await page.waitForSelector('[data-tl-statement]', { timeout: 30000 });
  check((await page.textContent('[data-tl-statement]')).length > 40, 'the statement stays on screen');
  const said = v.presentation.map((b) => b.say).filter(Boolean);
  check(said.every((l) => clips.get(l) === 200), `the presentation's ${said.length} sentences each had their clip`);

  // the copy: the questions before the last, judged on screen
  for (const [i, q] of (v.search.copy ?? []).entries()) {
    await play(q.beats, family, { label: `q${i + 1}` });
    await page.waitForFunction((n) => document.querySelectorAll('[data-tl-kept]').length >= n, i + 1, { timeout: 60000 });
    if (i === 0 && v.search.copy.length > 1) {
      // where he was: the copy is found again after a reload
      await page.waitForTimeout(1500);
      await page.reload();
      await page.waitForSelector('[data-tl-cover]', { timeout: 20000 });
      await page.click('[data-tl-start]');
      await stageIs('search', 60000);
      check(await page.waitForFunction(() => document.querySelectorAll('[data-tl-kept]').length >= 1, null, { timeout: 20000 }).then(() => true, () => false), 'after a reload the copy keeps question 1 and waits at question 2');
      await shot('copy-again');
    }
  }
  await page.waitForSelector('[data-tl-answer]', { timeout: 60000 });
  await quiet();
  await shot('last-question');
  await overflow('last question');

  if (await page.$('[data-tl-more]')) {
    for (let i = 0; i < 6 && !(await page.isDisabled('[data-tl-more]')); i += 1) { await page.click('[data-tl-more]'); await page.waitForTimeout(1300); }
    await shot('sandbox');
    await overflow('sandbox');
  }
  check(await page.isDisabled('[data-tl-key="1"]'), 'no key before a try');
  await page.waitForTimeout(SOON + 500);
  await type('[data-tl-answer]', mistake);
  await page.click('[data-tl-check]');
  await page.waitForFunction(() => document.querySelector('[data-tl-zero-says]')?.classList.contains('bad'), null, { timeout: 15000 });
  check(!(await zero()).includes(String(answer)), 'the declared mistake’s reply does not give the answer');
  await shot('first-wrong');
  await overflow('first wrong');
  await page.click('[data-tl-key="1"]');
  await page.waitForTimeout(1500);
  await shot('key');
  await overflow('key');
  const closed = await api(`/challenges/${CHALLENGE}/replay`);
  check(closed.status === 403, 'the session’s text is refused before the gate');
  await page.waitForTimeout(SOON + 500);
  await type('[data-tl-answer]', answer);
  await page.fill('[data-tl-draft]', 'Je compare les deux prix juste après l’égalité.');
  await page.click('[data-tl-check]');
  await page.waitForSelector('[data-tl-gate]', { timeout: 30000 });
  await shot('solved');
  await overflow('solved');

  await quiet();
  await page.click('[data-tl-session]');
  await stageIs('session');
  const after = (await (await api(`/challenges/${CHALLENGE}/replay`)).json()).replay;
  const end = await play(after.voiced.session, family, { label: 'session' });
  check(end === 'card', 'the session ends on its card');
  await page.waitForSelector('[data-tl-won]', { timeout: 240000 });
  await page.waitForTimeout(900);
  await shot('card');
  await overflow('card');
  check((await page.textContent('[data-tl-won]')).includes(after.voiced.card.title), 'the tool card is won');
  check([...clips.values()].every((s) => s === 200), `no clip was refused or missing (${clips.size} asked)`);
  const final = (await (await api(`/challenges/${CHALLENGE}`)).json()).challenge.state;
  check(final.status === 'solved', `the server holds the outcome: ${final.status}`);
}

check(!wrongShownRight, 'a wrong choice never lights the right one');
check(errors.length === 0, `no page error${errors.length ? ` — ${errors.slice(0, 4).join(' | ')}` : ''}`);
check(refused.length === 0, `no refused request${refused.length ? ` — ${refused.join(' | ')}` : ''}`);
await browser.close();
console.log(fail.length ? `\n${fail.length} FAILED` : '\nthe walk passed');
process.exit(fail.length ? 1 : 0);
