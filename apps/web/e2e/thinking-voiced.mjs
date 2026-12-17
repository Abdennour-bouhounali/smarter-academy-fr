#!/usr/bin/env node
/**
 * WALK of a VOICED CHALLENGE of « Le labo des énigmes » (THINKING_LAB.md « Voiced challenges ») at 1366 × 768, on a REAL
 * local API (the gate, the numbers of each student and the clips are the server's: nothing is doubled here).
 *
 *   # the API, on a database that may be thrown away, with the two local knobs of config/thinking_lab.php:
 *   THINKING_LAB_MIN_SECONDS=4 php8.4 artisan serve --port=8010          (and THINKING_LAB_THINK_HOURS=0 for --gate)
 *   # the app, with the lab shown, as a BUILT copy (a dev server reloads the page when another session edits a file):
 *   VITE_API_URL=http://localhost:8010/api/v1 npx vite build --outDir <dir> && npx vite preview --outDir <dir> --port 4173
 *   E2E_BASE=http://localhost:4173 E2E_API=http://localhost:8010/api/v1 E2E_EMAIL=… E2E_PASSWORD=… \
 *     node apps/web/e2e/thinking-voiced.mjs <outDir> [--challenge=snail-in-well] [--gate] [--soon=4]
 *
 * Default: a student who never opened the challenge — the cover, the whole presentation with its voice, the sandbox,
 * a declared mistake and its key, an essay sent too soon, one sent without a draft, three counted tries (the session
 * stays closed: its clips are refused), then the right answer, the whole guided session with wrong gestures on the
 * way, the card, and the page opened again. `--gate`: three wrong tries on an API whose thinking time is 0 open the
 * session without the answer (« learned »).
 * It fails on: a page error, a refused request it did not expect, a text that leaves its box, a sentence shown without
 * its clip, a wrong choice that shows the right one.
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const out = args.find((a) => !a.startsWith('--')) ?? 'thinking-voiced-out';
const flag = (name, fallback = null) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? (args.includes(`--${name}`) ? true : fallback);
const BASE = process.env.E2E_BASE ?? 'http://localhost:5174';
const API = process.env.E2E_API ?? 'http://localhost:8010/api/v1';
const ID = flag('challenge', 'snail-in-well');
const GATE = flag('gate', false) === true;
const SOON = Number(flag('soon', 4)) * 1000;
mkdirSync(out, { recursive: true });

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
const before = (await (await api(`/challenges/${ID}`)).json()).challenge;
if (before.attempts.length) throw new Error(`this student already tried ${ID}: use another account or a fresh database`);
const depth = Number(before.voiced.scene.props.depth);
const answer = depth - 2;
console.log(`student ${process.env.E2E_EMAIL} · depth ${depth} m · mode ${GATE ? 'gate' : 'solve'}`);

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
const errors = [];
const refused = [];
const clips = new Map();
page.on('pageerror', (e) => errors.push(`page: ${e}`));
page.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(m.text().slice(0, 240)));
page.on('response', (r) => {
  const u = r.url().split('/thinking-lab')[1];
  if (!u) return;
  const clip = u.match(/\/voice\/([a-z0-9-]+)$/)?.[1];
  if (clip) clips.set(clip, r.status());
  else if (r.status() >= 400) refused.push(`${r.status()} ${u}`);
});
await page.addInitScript((t) => localStorage.setItem('token', t), login.token);

const shot = (name) => page.screenshot({ path: join(out, `${name}.png`) });
const stageIs = (s, timeout = 120000) => page.waitForSelector(`.tlp[data-tl-stage="${s}"]`, { timeout });
const zero = () => page.textContent('[data-tl-zero-says]').catch(() => '');
/** Zéro's bubble holds this mood and (part of) this text. */
const zeroSays = async (mood, part, timeout = 15000) => {
  await page.waitForFunction(([m, p]) => { const b = document.querySelector('[data-tl-zero-says]'); return b && (!m || b.classList.contains(m)) && b.textContent.includes(p); }, [mood, part], { timeout });
};
/** No text leaves its box (the stage is scaled: scroll sizes are compared, a pixel of slack). */
const overflow = async (where) => {
  const bad = await page.evaluate(() =>
    [...document.querySelectorAll('.tlp-bubble,.tlp-card,.tlp-nb,.tlp-nb div:not(.x),.tlp-zone,.tlp-opt,.tlp-rail,.tlp-mcard,.tlp-chip,.tlp-keyb')]
      .filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
      .map((el) => `${el.className.split(' ')[0]} « ${el.textContent.trim().slice(0, 40)} »`));
  const nb = await page.evaluate(() => { const n = document.querySelector('.tlp-nb'); if (!n) return null; const r = n.getBoundingClientRect(); return [...n.children].filter((c) => c.getBoundingClientRect().right > r.right - 4).map((c) => c.textContent.slice(0, 40)); });
  check(bad.length === 0 && !(nb?.length), `${where}: nothing leaves its box${bad.length ? ` — ${bad.join(' · ')}` : ''}${nb?.length ? ` — notebook: ${nb.join(' · ')}` : ''}`);
};
/** A sentence is on screen at once; its clip arrives a moment later. */
const clipOk = async (line) => {
  for (let i = 0; i < 40 && clips.get(line) === undefined; i += 1) await page.waitForTimeout(150);
  return clips.get(line) === 200;
};
const type = async (sel, text) => { await page.fill(sel, ''); await page.type(sel, String(text)); };
const tries = () => page.getAttribute('[data-tl-tries]', 'data-tl-tries').then(Number).catch(() => null);
const submit = async (value, draft = null) => {
  await type('[data-tl-answer]', value);
  if (draft) await page.fill('[data-tl-draft]', draft);
  await page.click('[data-tl-check]');
};

// ── the hall, the archipelago, the island, the cover ──
await page.goto(`${BASE}/espace/enigmes`);
await page.waitForSelector('[data-tl-place] >> nth=0', { timeout: 20000 });
await shot('00-hall');
await page.click('a[href="/espace/enigmes/echelle"]');
await page.waitForSelector('[data-tl-archipel]', { timeout: 20000 });
await shot('00-ladder');
// the archipelago holds an island per level; the challenge is a stone of one of them
for (const level of await page.$$eval('[data-tl-level]', (els) => els.map((e) => e.getAttribute('data-tl-level')))) {
  await page.goto(`${BASE}/espace/enigmes/echelle/niveau/${level}`);
  await page.waitForSelector('[data-tl-stone]', { timeout: 20000 });
  if (await page.$(`a[href="/espace/enigmes/${ID}"]`)) break;
}
await shot('00-level');
await page.click(`a[href="/espace/enigmes/${ID}"]`);
await page.waitForSelector('[data-tl-cover]', { timeout: 20000 });
await shot('01-cover');
await overflow('cover');

// ── 1. the presentation, heard to its last word ──
await page.click('[data-tl-start]');
await stageIs('present');
await page.waitForFunction(() => document.querySelector('.tlp').dataset.tlTalking === 'z', null, { timeout: 15000 });
await page.waitForTimeout(6000);
await shot('02-presentation');
await overflow('presentation');
await page.waitForSelector('[data-tl-statement]', { timeout: 90000 });
await stageIs('search');
await page.waitForFunction(() => document.querySelector('.tlp').dataset.tlTalking === '', null, { timeout: 30000 });
const said = Object.keys(before.voiced.lines).filter((l) => before.voiced.presentation.some((b) => b.say === l));
check(said.every((l) => clips.get(l) === 200), `the presentation's ${said.length} sentences each had their clip`);
check((await page.textContent('[data-tl-statement]')).includes(`${depth} mètres`), `the statement carries HIS number (${depth} m)`);
await shot('03-search');
await overflow('search');

// ── 2. the search: the sandbox, then the server judges ──
for (const b of ['day', 'night', 'day', 'night']) {
  await page.click(`[data-tl-${b}-pass]`);
  await page.waitForFunction((k) => !document.querySelector('[data-tl-sandbox] .tlp-btn[disabled]') || document.querySelector(`[data-tl-${k === 'day' ? 'night' : 'day'}-pass]`)?.disabled === false || document.querySelector('[data-tl-sandbox] p').textContent.includes('joué'), b, { timeout: 8000 });
}
check(await page.isDisabled('[data-tl-day-pass]') && await page.isDisabled('[data-tl-night-pass]'), 'the sandbox stops after its two days');
check((await page.getAttribute('[data-tl-scene]', 'data-tl-height')) === '2', 'after two days and two nights the snail is at 2 m');
await zeroSays(null, 'sans la jouer');
await shot('04-sandbox-done');

check(await page.isDisabled('[data-tl-key="1"]'), 'no key before a try');
await submit(depth); // the declared mistake: one metre a day
await zeroSays('bad', 'une fois dehors');
check((await tries()) === 1, 'a wrong answer counts one try');
check(await clipOk('mistake-0'), 'the mistake’s own reply is spoken');
check(!(await zero()).includes(String(answer)), 'the reply does not give the answer');
await shot('05-first-wrong');
await overflow('first wrong');
await page.click('[data-tl-key="1"]');
await zeroSays(null, 'Première clé');
check(await clipOk('key-1'), 'the opened key is spoken');
await shot('06-key');

await submit(depth - 5); // sent at once: too soon to count
await zeroSays('bad', 'trop vite');
check((await tries()) === 1, 'a try sent too soon does not count');
await page.waitForTimeout(SOON + 500);
await submit(depth - 5); // no draft
await zeroSays('bad', 'ce que tu as changé');
check((await tries()) === 1, 'from the second try, no draft: not counted');
await shot('07-draft-asked');
await submit(depth - 5, 'Je compte maintenant les nuits une par une.');
await zeroSays('bad', 'Teste ta réponse');
check((await tries()) === 2, 'with a draft the second try counts');
await page.waitForTimeout(SOON + 500);
await submit(depth - 3, 'Je regarde la hauteur du matin, pas celle du soir.'); // « near »
await zeroSays('bad', 'tout près');

if (GATE) {
  await page.waitForSelector('[data-tl-gate]', { timeout: 15000 });
  await shot('08-gate-open');
  await overflow('gate open');
} else {
  await page.waitForSelector('[data-tl-wait]', { timeout: 15000 });
  await zeroSays(null, 'jusqu’à demain', 30000);
  check(!(await page.$('[data-tl-session]')), 'three tries: the session stays closed for the thinking time');
  const s = await api(`/challenges/${ID}/voice/s6`);
  check(s.status === 403, 'a clip of the session is refused before the gate');
  check((await api(`/challenges/${ID}/replay`)).status === 403, 'the session’s text is refused before the gate');
  await shot('08-wait');
  await overflow('wait');
  await page.waitForTimeout(SOON + 500);
  await submit(answer, 'Le dernier jour, il ne glisse plus.');
  await zeroSays('good', `jour ${answer}`, 20000);
  check(await clipOk('ok'), 'the « found » sentence is spoken once solved');
  await page.waitForSelector('[data-tl-gate]');
  await shot('09-solved');
  await overflow('solved');
}

// ── 3. the guided session: every zone is answered, a wrong gesture first ──
await page.waitForFunction(() => document.querySelector('.tlp').dataset.tlTalking === '', null, { timeout: 40000 });
await page.click('[data-tl-session]');
await stageIs('session');
let n = 10;
let wrongShownRight = false;
const seen = new Set();
for (let guard = 0; guard < 200; guard += 1) {
  if (await page.$('[data-tl-won]')) break;
  const kind = await page.getAttribute('[data-tl-zone]', 'data-tl-zone', { timeout: 1500 }).catch(() => '');
  if (kind === 'next' || kind === 'press') {
    if (!seen.has(`shot${n}`) && kind === 'next') { seen.add(`shot${n}`); await shot(`${n}-session`); await overflow(`session ${n}`); n += 1; }
    await page.click(kind === 'next' ? '[data-tl-next]' : '[data-tl-press]');
  } else if (kind === 'choose') {
    const count = await page.locator('[data-tl-option]').count();
    for (let i = 0; i < count; i += 1) {
      if (await page.$('.tlp-opt.yes')) break;
      const o = page.locator(`[data-tl-option="${i}"]`);
      if ((await o.getAttribute('class')).includes('no')) continue;
      await o.click();
      await page.waitForTimeout(500);
      if ((await o.getAttribute('class')).includes('no') && (await page.$('.tlp-opt.yes'))) wrongShownRight = true;
      if (i === 0) { await shot(`${n}-choice`); await overflow('choice'); n += 1; }
    }
    await page.waitForFunction(() => document.querySelector('[data-tl-zone]')?.dataset.tlZone !== 'choose', null, { timeout: 30000 });
  } else if (kind === 'type') {
    if (!seen.has('typed')) {
      seen.add('typed');
      await type('[data-tl-typed]', answer + 2);
      await page.click('[data-tl-typed-check]');
      await zeroSays('bad', 'Compte');
      await shot(`${n}-typed-wrong`); n += 1;
      await type('[data-tl-typed]', answer);
      await page.keyboard.press('Enter');
      await zeroSays('good', `jour ${answer}`);
    }
  } else if (kind === 'label') {
    if (!seen.has('pick')) {
      seen.add('pick');
      await page.click('[data-tl-tick="2"]');
      await zeroSays('bad', 'plus haut');
      const dayOver = () => page.waitForFunction(() => ['soir', 'dehors !'].includes(document.querySelector('[data-tl-scene]').dataset.tlPhase), null, { timeout: 8000 });
      await dayOver();
      check((await page.getAttribute('[data-tl-scene]', 'data-tl-height')) === '5', 'the world tried HIS height: from 2 m the snail is at 5 m in the evening');
      await shot(`${n}-pick-low`); n += 1;
      await page.click(`[data-tl-tick="${depth - 1}"]`); // while Zéro is still speaking: his gesture cuts the sentence
      await zeroSays('bad', 'plus bas');
      await dayOver();
      await page.click(`[data-tl-tick="${depth - 3}"]`);
      await zeroSays('good', `${depth - 3} mètres`);
    }
  } else if (kind === 'log' && !seen.has('log')) {
    await page.waitForFunction(() => document.querySelectorAll('.tlp-log span').length >= 5, null, { timeout: 30000 });
    seen.add('log');
    await shot(`${n}-run`); await overflow('run'); n += 1;
  }
  await page.waitForTimeout(700);
}
await page.waitForSelector('[data-tl-won]', { timeout: 240000 });
await page.waitForTimeout(900);
await shot(`${n}-card`);
await overflow('card');
check(!wrongShownRight, 'a wrong choice never lights the right one');
check(['typed', 'pick', 'log'].every((k) => seen.has(k)), 'the session made him type, touch the ruler and run the days');
const after = (await (await api(`/challenges/${ID}/replay`)).json()).replay;
const heard = Object.keys(after.voiced.lines).filter((l) => clips.get(l) === 200);
const session = JSON.stringify(after.voiced.session);
const expected = Object.keys(after.voiced.lines).filter((l) => session.includes(`"${l}"`) && !/^q(1a|1b|2low|2high|3no)$/.test(l));
check(expected.every((l) => heard.includes(l)), `the session's sentences each had their clip (${heard.length} of ${Object.keys(after.voiced.lines).length} lines fetched)`);
check([...clips.values()].every((s) => s === 200), `no clip was refused or missing (${clips.size} asked)`);
check((await page.textContent('[data-tl-won]')).includes(after.voiced.card.title), 'the tool card is won');
const final = (await (await api(`/challenges/${ID}`)).json()).challenge.state;
check(final.status === (GATE ? 'learned' : 'solved'), `the server holds the outcome: ${final.status}`);

// ── where he was: the page opened again ──
await page.reload();
await page.waitForSelector('[data-tl-cover] [data-tl-session]', { timeout: 20000 });
await shot(`${n + 1}-again`);
check(true, 'opened again, a finished challenge offers its session');

check(errors.length === 0, `no page error${errors.length ? ` — ${errors.slice(0, 4).join(' | ')}` : ''}`);
check(refused.length === 0, `no refused request${refused.length ? ` — ${refused.join(' | ')}` : ''}`);
await browser.close();
console.log(fail.length ? `\n${fail.length} FAILED` : '\nthe walk passed');
process.exit(fail.length ? 1 : 0);
