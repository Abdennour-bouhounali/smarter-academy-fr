// « CONTRÔLE DEMAIN ? 15 MINUTES. » — the door /espace/controle and the session it starts (the product map's platform
// line; YEAR_COMPASS.md §10). The server is DOUBLED in the browser (Playwright `page.route`) with the shapes of apps/api
// StudyPlanController (`GET /plan`, `POST /plan/controle`, `POST /plan/sessions`, `POST /plan/controle/ressenti`); the
// flag `compass` is switched on for this browser only. The pupil has NO boussole and NO plan (the TikTok pupil).
//   E2E_BASE=http://localhost:<port> node apps/web/e2e/test-eve.mjs <outDir>
// 1366×768. A screenshot per moment; every screen is checked for scroll, cut text and console errors.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const OUT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : `${tmpdir()}/test-eve`;
mkdirSync(OUT, { recursive: true });

let oks = 0;
const fails = [];
const consoleErrors = [];
const check = (cond, msg) => {
  if (cond) {
    oks += 1;
    console.log('ok  ', msg);
  } else {
    fails.push(msg);
    console.log('FAIL', msg);
  }
  return cond;
};

/* ---------------- the doubled server ---------------- */
const TODAY = '2026-12-16'; // a Wednesday
const add = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const wd = (iso) => ((new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;
const THALES = { code: 'thales-et-triangles-semblables', title: 'Thalès et triangles semblables' };
const LESSON = { code: 'thales-configuration-papillon', title: 'Thalès' };
const STEPS = {
  5: [{ kind: 'point', minutes: 5, count: 4, lesson: null }],
  15: [
    { kind: 'revision', minutes: 6, count: null, lesson: LESSON },
    { kind: 'practice', minutes: 7, count: 8, lesson: LESSON },
    { kind: 'point', minutes: 2, count: 2, lesson: null },
  ],
  30: [
    { kind: 'revision', minutes: 12, count: null, lesson: LESSON },
    { kind: 'practice', minutes: 11, count: 12, lesson: LESSON },
    { kind: 'point', minutes: 2, count: 2, lesson: null },
    { kind: 'game', minutes: 5, count: null, lesson: null },
  ],
};
const WHEN = { tomorrow: 1, soon: 3, next_week: 7 };

const freshState = () => ({ test: null, mode: 'none', minutes: 15, testAfter: null, calls: [] });

function payload(s) {
  const weekFrom = add(TODAY, -(wd(TODAY) - 1));
  const ready = Boolean(s.test);
  const planned = (d) => [1, 3, 6].includes(wd(d)) && d >= TODAY;
  const sessions = [];
  for (let k = 0; k < 7; k++) {
    const d = add(weekFrom, k);
    if (!ready || !(planned(d) || (d === TODAY && s.mode !== 'none'))) continue;
    const state = d === TODAY ? (s.mode === 'done' ? 'done' : 'today') : 'planned';
    sessions.push({ date: d, state, unit: THALES, reason: d <= s.test.on ? 'test' : null });
  }
  const next = [];
  for (let k = 1; ready && next.length < 3 && k < 21; k++)
    if (planned(add(TODAY, k))) next.push({ date: add(TODAY, k), unit: THALES, why: 'test' });
  const state = !ready ? 'none' : s.mode === 'done' ? 'done' : s.mode === 'session' ? 'session' : 'rest';
  return {
    enabled: true,
    ready,
    checked: false,
    today: TODAY,
    minutes: 15,
    weekdays: [1, 3, 6],
    test: s.test ? { unit: THALES, on: s.test.on } : null,
    week: { from: weekFrom, to: add(weekFrom, 6), done: s.mode === 'done' ? 1 : 0, total: 3, sessions },
    days: Array.from({ length: 7 }, (_, k) => ({
      date: add(TODAY, k),
      weekday: wd(add(TODAY, k)),
      today: k === 0,
      planned: ready && (planned(add(TODAY, k)) || (k === 0 && s.mode !== 'none')),
      done: k === 0 && s.mode === 'done',
      test: Boolean(s.test) && add(TODAY, k) === s.test.on,
    })),
    now: {
      state,
      number: state === 'session' ? 1 : state === 'done' ? 1 : null,
      unit: ready ? { ...THALES, state: 'not_measured' } : null,
      why: ready ? 'test' : null,
      reason: ready ? 'test' : null,
      steps: state === 'session' || state === 'rest' ? STEPS[s.minutes] : [],
      missedOn: null,
      nextOn: next[0]?.date ?? null,
    },
    next,
    periods: [],
    exam: null,
    testAfter: s.testAfter,
  };
}

const json = (route, body, status = 200) =>
  route.fulfill({
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': '*',
    },
    body: JSON.stringify(body),
  });

async function wire(ctx, server) {
  await ctx.route('**/src/config/features.js*', async (route) => {
    const res = await route.fetch();
    const body = (await res.text()).replace('compass: false', 'compass: true');
    await route.fulfill({ response: res, body });
  });
  await ctx.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname.replace(/^.*\/api\/v1/, '');
    const method = req.method();
    if (method === 'OPTIONS') return json(route, {});
    let body = null;
    try {
      body = req.postDataJSON();
    } catch {
      body = null;
    }
    server.calls.push({ method, path, body });
    if (path === '/auth/me')
      return json(route, {
        success: true,
        user: {
          id: 9582,
          name: 'Inès Morel',
          firstName: 'Inès',
          lastName: 'Morel',
          role: 'student',
          roles: ['student'],
          email: 'ines@example.test',
          email_verified_at: '2026-12-16T00:00:00Z',
          emailVerified: true,
          nameComplete: true,
          level: '3e',
          grade: '3e',
        },
      });
    if (path === '/plan' && method === 'GET') return json(route, { success: true, plan: payload(server) });
    if (path === '/plan' && method === 'PUT') {
      if ('test' in body) server.test = body.test;
      return json(route, { success: true, plan: payload(server) });
    }
    if (path === '/plan/controle' && method === 'POST') {
      server.test = { unit: body.unit, on: add(TODAY, WHEN[body.when]) };
      if (body.when === 'tomorrow') server.mode = 'session';
      return json(route, { success: true, plan: payload(server) });
    }
    if (path === '/plan/sessions' && method === 'POST') {
      if (body?.minutes) server.minutes = body.minutes;
      server.mode = 'session';
      return json(route, { success: true, plan: payload(server) });
    }
    if (path === '/plan/controle/ressenti' && method === 'POST') {
      server.feeling = body.feeling;
      server.testAfter = null;
      return json(route, { success: true, plan: payload(server) });
    }
    if (path === '/me/tours') return json(route, { success: true, eligible: false, tours: {} });
    if (path === '/compass') return json(route, { success: true, compass: { enabled: true } });
    return json(route, { success: true, data: [] });
  });
}

async function open(browser, server) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem('token', 'qa-fake-token');
    } catch {
      /* noop */
    }
  });
  await wire(ctx, server);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => {
    consoleErrors.push(e.message);
    console.log('pageerror', e.message);
  });
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|fonts|ERR_|Failed to load resource/.test(m.text())) {
      consoleErrors.push(m.text().slice(0, 160));
      console.log('console.error', m.text().slice(0, 300));
    }
  });
  return { ctx, page };
}

const noScroll = (page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollHeight <= window.innerHeight + 1 &&
      document.documentElement.scrollWidth <= window.innerWidth + 1,
  );

/** No text of the page is cut by its box (ellipsis and line clamps aside) and nothing leaves the window. */
const clipped = (page) =>
  page.evaluate(() => {
    const bad = [];
    for (const el of document.querySelectorAll('.pt-berth, .pt-berth *, .pt-plan-say, .pt-plan-feel, .pt-plan-count, .pt-eve-stops li, .pt-eve-when, .pt-eve-say, .pt-eve-noted, .pt-sheet, .pt-words, .pt-words *, .pt-knob')) {
      const r = el.getBoundingClientRect();
      if (
        r.width &&
        (r.right > window.innerWidth + 1 || r.bottom > window.innerHeight + 1 || r.left < -1 || r.top < -1)
      )
        bad.push(`leaves the window: ${el.className}`);
    }
    for (const el of document.querySelectorAll('.pt-berth *, .pt-eve-stops *, .pt-eve-when *, .pt-sheet *')) {
      const cs = getComputedStyle(el);
      if (cs.textOverflow === 'ellipsis' || cs.webkitLineClamp !== 'none') continue;
      if (el.scrollWidth > el.clientWidth + 2 && cs.overflow === 'hidden')
        bad.push(`cut: ${el.tagName}.${el.className}`);
    }
    for (const box of document.querySelectorAll('.pt-berth, .pt-sheet'))
      if (box.scrollHeight > box.clientHeight + 2) bad.push(`${box.className} overflows`);
    return bad;
  });

/** Do two boxes overlap? (the home's small door must never sit on the board or the greeting) */
const overlaps = (page, a, b) =>
  page.evaluate(
    ([sa, sb]) => {
      const x = document.querySelector(sa)?.getBoundingClientRect();
      const y = document.querySelector(sb)?.getBoundingClientRect();
      if (!x || !y) return false;
      return !(x.right <= y.left || y.right <= x.left || x.bottom <= y.top || y.bottom <= x.top);
    },
    [a, b],
  );

async function enter(page) {
  await page.waitForTimeout(600);
  const b = page.locator('[data-hub-welcome] button');
  if (await b.count())
    await b
      .first()
      .click()
      .catch(() => {});
}

async function shot(page, name) {
  await page.waitForTimeout(1300);
  check(await noScroll(page), `${name}: nothing scrolls`);
  const cut = await clipped(page);
  check(cut.length === 0, `${name}: nothing is cut${cut.length ? ' — ' + cut.slice(0, 3).join(' | ') : ''}`);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log('shot', `${OUT}/${name}.png`);
}

const browser = await chromium.launch();
const t0 = Date.now();
try {
  // ── 1. the TikTok pupil: no boussole, no plan — « Contrôle demain » from « Aujourd'hui » ──
  const server = freshState();
  const { ctx, page } = await open(browser, server);
  await page.goto(`${BASE}/espace`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-home-board-state]', { timeout: 60000 });
  await enter(page);
  check(
    (await page.getAttribute('[data-home-board-state]', 'data-home-board-state')) === 'notReady',
    'home: no boussole, the board offers « Ma boussole »',
  );
  check((await page.locator('[data-home-eve]').count()) === 1, 'home: ONE small door « Contrôle demain ? »');
  await shot(page, '1-home-card');
  // measured once the screen has landed (the cards pop in)
  check(
    !(await overlaps(page, '[data-home-eve]', '[data-home-board-state]')),
    'home: the small door is not on the board',
  );
  check(!(await overlaps(page, '[data-home-eve]', '.pt-hello')), 'home: the small door is not on the greeting');

  await page.click('[data-home-eve]');
  await page.waitForSelector('[data-eve-step="chapter"]', { timeout: 60000 });
  const tiles = await page.locator('[data-eve-unit]').count();
  const soon = await page.locator('[data-eve-soon]').count();
  check(tiles === 13, `door: the thirteen chapters of 3e (${tiles}, ${soon} « Bientôt »)`);
  const order = await page.$$eval('[data-eve-unit]', (els) => els.map((e) => e.hasAttribute('data-eve-soon')));
  check(
    order.indexOf(true) === -1 || !order.slice(order.indexOf(true)).includes(false),
    'door: chapters with content first',
  );
  check((await page.locator('button[data-eve-soon]').count()) === 0, 'door: a « Bientôt » chapter is not a button');
  await shot(page, '2-door-chapter');

  // press 1: the chapter
  await page.click(`[data-eve-unit="${THALES.code}"]`);
  await page.waitForSelector('[data-eve-step="when"]');
  check((await page.locator('[data-eve-when]').count()) === 3, 'door: three answers, no date picker');
  check((await page.textContent('[data-eve-say]')).includes('Thalès'), 'door: Zéro says the chapter back');
  await shot(page, '3-door-when');
  await page.click('[data-eve-back]');
  await page.waitForSelector('[data-eve-step="chapter"]');
  check(true, 'door: « Un autre chapitre » goes back to the chapters');
  await page.click(`[data-eve-unit="${THALES.code}"]`);

  // press 2: demain — the session starts NOW, on the plan's own screen
  await page.click('[data-eve-when="tomorrow"]');
  await page.waitForSelector('[data-plan-state="session"]', { timeout: 60000 });
  const sent = server.calls.find((c) => c.path === '/plan/controle');
  check(
    sent?.body?.unit === THALES.code && sent?.body?.when === 'tomorrow' && !('minutes' in (sent?.body ?? {})),
    'demain: the chapter and « tomorrow » are sent, 15 min by default',
  );
  check(!server.calls.some((c) => c.path.startsWith('/compass/sessions')), 'demain: no boussole was asked first');
  check((await page.locator('[data-plan-eve]').count()) === 1, 'session: « CONTRÔLE DEMAIN · Thalès… »');
  check(
    (await page.locator('[data-plan-station]').count()) === 3,
    'session: three stations (essentials, practice, point)',
  );
  check(
    (await page.getAttribute('[data-plan-station="0"]', 'data-plan-station-state')) === 'current',
    'session: the first station is current',
  );
  check(
    (await page.locator('[data-plan-step-go="revision"]').count()) === 1,
    'session: ONE main key, « Revoir l’essentiel »',
  );
  await shot(page, '4-eve-session');

  // 5 / 15 / 30 if he asks
  await page.click('[data-plan-len="30"]');
  await page.waitForFunction(() => document.querySelectorAll('[data-plan-station]').length === 4);
  check(
    server.calls.some((c) => c.path === '/plan/sessions' && c.body?.minutes === 30),
    'session: « 30 min » asks the server, four stations',
  );
  await shot(page, '5-eve-30min');
  await page.click('[data-plan-len="15"]');
  await page.waitForFunction(() => document.querySelectorAll('[data-plan-station]').length === 3);

  // press 3: he is working — the chapter's essentials
  await page.click('[data-plan-step-go="revision"]');
  await page.waitForURL(/\/espace\/revision\//, { timeout: 30000 });
  check(true, `press 3: the chapter’s essentials open (${new URL(page.url()).pathname})`);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/6-revision-opened.png` });

  // back: the practice, then the point; the point brings him back done
  await page.goto(`${BASE}/espace/plan`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-plan-step-go="practice"]', { timeout: 60000 });
  check(
    (await page.locator('[data-plan-lens]').count()) === 0,
    'session: once started, the minutes are not asked again',
  );
  await page.click('[data-plan-step-go="practice"]');
  await page.waitForURL(/\/espace\/pratique\/thales-configuration-papillon/);
  check(true, 'session: « M’entraîner » opens the practice of the chapter');
  await page.goto(`${BASE}/espace/plan`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-plan-step-go="point"]', { timeout: 60000 });
  await page.click('[data-plan-step-go="point"]');
  await page.waitForURL(/\/espace\/boussole\?point=thales-et-triangles-semblables/);
  check(true, 'session: « Faire le point » opens the point on the chapter (no full boussole)');
  server.mode = 'done';
  await page.goto(`${BASE}/espace/plan?fait=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-plan-state="done"]', { timeout: 60000 });
  check(
    (await page.locator('[data-plan-boussole-line] [data-plan-boussole]').count()) === 1,
    'done: ONE calm line offers « Ma boussole » (no wall)',
  );
  await shot(page, '7-eve-done');

  // on « Aujourd'hui », the session done: no main button pushes, the card stays small
  await page.goto(`${BASE}/espace`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-home-board-state="done"]', { timeout: 60000 });
  await shot(page, '8-home-after');
  await ctx.close();

  // ── 2. a test later: the plan's test mode, he lands on his board ──
  {
    const s2 = freshState();
    const { ctx: c2, page: p2 } = await open(browser, s2);
    await p2.goto(`${BASE}/espace/controle`, { waitUntil: 'domcontentloaded' });
    await p2.waitForSelector('[data-eve-unit]', { timeout: 60000 });
    await p2.click(`[data-eve-unit="${THALES.code}"]`);
    await p2.click('[data-eve-when="next_week"]');
    await p2.waitForURL(/\/espace\/plan$/, { timeout: 60000 });
    await p2.waitForSelector('[data-plan-test]', { timeout: 60000 });
    check(s2.test?.on === add(TODAY, 7), 'later: « la semaine prochaine » sets the plan’s test');
    check((await p2.locator('[data-plan-state="session"]').count()) === 0, 'later: no session is started for him');
    check(
      ((await p2.textContent('[data-plan-test]')) ?? '').includes('Contrôle'),
      'later: the board says the test (« ✔ Contrôle … »)',
    );
    await shot(p2, '9-later-board');
    // the board's test key opens the same door, with what is noted and how to cancel it
    await p2.click('[data-plan-test]');
    await p2.waitForSelector('[data-eve-noted]', { timeout: 60000 });
    await shot(p2, '10-door-noted');
    await c2.close();
  }

  // ── 3. the day after: ONE light question, his own ──
  {
    const s3 = freshState();
    s3.test = { unit: THALES.code, on: add(TODAY, 30) }; // a later one keeps his line
    s3.testAfter = { unit: THALES, on: add(TODAY, -1) };
    const { ctx: c3, page: p3 } = await open(browser, s3);
    await p3.goto(`${BASE}/espace`, { waitUntil: 'domcontentloaded' });
    await p3.waitForSelector('[data-plan-feel]', { timeout: 60000 });
    await enter(p3);
    check(
      (await p3.locator('[data-plan-feel-answer]').count()) === 3,
      'after: three answers (bien, moyen, pas terrible)',
    );
    await shot(p3, '11-home-feeling');
    // « Ton plan » asks the same question, in its own look
    await p3.goto(`${BASE}/espace/plan`);
    await p3.waitForSelector('.pt-feel [data-plan-feel-answer]', { timeout: 60000 });
    const drawn = await p3.$$eval('.pt-feel-row button', (els) => els.every((el) => parseFloat(getComputedStyle(el).borderTopWidth) > 1 && el.clientHeight > 30));
    check(drawn, 'after: on the plan too, three drawn keys');
    await shot(p3, '11b-plan-feeling');
    await p3.goto(`${BASE}/espace`);
    await p3.waitForSelector('[data-plan-feel]', { timeout: 60000 });
    await p3.click('[data-plan-feel-answer="medium"]');
    await p3.waitForFunction(() => !document.querySelector('[data-plan-feel]'));
    check(s3.feeling === 'medium', 'after: the answer is sent, the question leaves');
    await shot(p3, '12-home-after-feeling');
    await c3.close();
  }
} catch (e) {
  fails.push(`the walk stopped: ${String(e.message).split('\n')[0]}`);
  console.log('FAIL', `the walk stopped: ${String(e.message).split('\n')[0]}`);
  console.log(String(e.message).split('\n').slice(0, 8).join('\n'));
} finally {
  const ce = [...new Set(consoleErrors)];
  check(ce.length === 0, `no console error${ce.length ? ' — ' + ce.slice(0, 3).join(' | ') : ''}`);
  console.log(`walk test-eve: ${oks} ok, ${fails.length} FAIL, ${Math.round((Date.now() - t0) / 1000)} s`);
  if (fails.length) {
    console.log('failed:\n  - ' + fails.join('\n  - '));
    process.exitCode = 1;
  }
  await browser.close();
}
