// « TON PLAN » AND « AUJOURD'HUI » LED BY IT, AND THE PARENT'S VIEW (owner, 2026-12-13; the mockup
// docs/reports/mockups/boussole-jeu.html, tabs 7, 8, 10). The server is DOUBLED in the browser (Playwright `page.route`),
// with the shapes of apps/api StudyPlanController / ParentController; the flag `compass` (off in config/features.js) is
// switched on for this browser only, by serving the module with `compass: true`.
//   E2E_BASE=http://localhost:<port> node apps/web/e2e/study-plan.mjs <outDir>
// Student at 1366×768, parent at 390×844. A screenshot per moment; every screen is checked for scroll and console errors.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const OUT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : `${tmpdir()}/study-plan`;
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
const U = {
  thales: { code: 'thales-et-triangles-semblables', title: 'Thalès et triangles semblables' },
  mult: { code: 'multiples-et-diviseurs', title: 'Multiples et diviseurs' },
  pow: { code: 'puissances-et-racines', title: 'Puissances et racine carrée' },
};
const STEPS = {
  5: [{ kind: 'point', minutes: 5, count: 4, lesson: null }],
  15: [
    { kind: 'lesson', minutes: 6, count: 0, lesson: { code: 'thales-configuration-papillon', title: 'Thalès' } },
    { kind: 'practice', minutes: 7, count: 8, lesson: { code: 'thales-configuration-papillon', title: 'Thalès' } },
    { kind: 'point', minutes: 2, count: 2, lesson: null },
  ],
  30: [
    { kind: 'lesson', minutes: 12, count: 0, lesson: { code: 'thales-configuration-papillon', title: 'Thalès' } },
    { kind: 'practice', minutes: 11, count: 12, lesson: { code: 'thales-configuration-papillon', title: 'Thalès' } },
    { kind: 'point', minutes: 2, count: 2, lesson: null },
    { kind: 'game', minutes: 5, count: 0, lesson: null },
  ],
};

function freshState(mode = 'session') {
  return { mode, ready: true, enabled: true, minutes: 15, weekdays: [1, 3, 6], test: null, deferred: null, calls: [] };
}

function payload(s) {
  const weekFrom = add(TODAY, -(wd(TODAY) - 1));
  const weekTo = add(weekFrom, 6);
  const planned = (d) => (s.weekdays.includes(wd(d)) && d !== s.movedFrom) || d === s.deferred;
  const testOn = s.test?.on ?? null;
  const days = Array.from({ length: 7 }, (_, k) => {
    const date = add(TODAY, k);
    return {
      date,
      weekday: wd(date),
      today: k === 0,
      planned: planned(date),
      done: k === 0 && s.mode === 'done',
      test: date === testOn,
    };
  });
  const unitFor = (d) =>
    s.test && d < s.test.on
      ? { code: s.test.unit, title: Object.values(U).find((u) => u.code === s.test.unit)?.title ?? s.test.unit }
      : d === TODAY
        ? U.thales
        : U.pow;
  const monday = weekFrom;
  const sessions = [];
  for (let k = 0; k < 7; k++) {
    const d = add(monday, k);
    if (!planned(d)) continue;
    let state = d < TODAY ? 'done' : d === TODAY ? 'today' : 'planned';
    if (d < TODAY && s.mode === 'missed') state = 'missed';
    if (d === TODAY && s.mode === 'done') state = 'done';
    if (d === TODAY && (s.mode === 'missed' || s.mode === 'rest')) continue;
    sessions.push({ date: d, state, unit: d < TODAY ? U.mult : unitFor(d) });
  }
  const done = sessions.filter((x) => x.state === 'done').length;
  const nextDates = [];
  for (let k = 1; nextDates.length < 3 && k < 21; k++) if (planned(add(TODAY, k))) nextDates.push(add(TODAY, k));
  const steps = s.mode === 'done' ? [] : STEPS[s.minutes];
  const sessionState = { session: 'session', done: 'done', missed: 'missed', rest: 'none' }[s.mode];
  return {
    enabled: s.enabled,
    ready: s.ready,
    today: TODAY,
    minutes: s.minutes,
    weekdays: s.weekdays,
    test: s.test ? { unit: { code: s.test.unit, title: unitFor(add(s.test.on, -1)).title }, on: s.test.on } : null,
    week: { from: weekFrom, to: weekTo, done: Math.min(3, done), total: 3, sessions },
    days,
    now: {
      state: sessionState,
      number: s.mode === 'session' || s.mode === 'missed' ? done + 1 : s.mode === 'done' ? done : null,
      unit: { ...U.thales, state: s.mode === 'done' ? 'almost' : 'to_work' },
      why: s.test ? 'test' : 'gap',
      steps,
      missedOn: s.mode === 'missed' ? add(TODAY, -2) : null,
      nextOn: nextDates[0] ?? null,
    },
    next: nextDates.map((date) => ({ date, unit: unitFor(date), why: 'gap' })),
    periods: [
      { key: 'catch_up', from: TODAY, to: '2027-02-07', count: 4 },
      { key: 'follow', from: '2027-02-08', to: '2027-04-30', count: 9 },
      { key: 'revise', from: '2027-05-01', to: '2027-06-28', count: 13 },
    ],
    exam: { date: '2027-06-28', weeks: 28 },
    checked: s.ready,
    testAfter: null,
  };
}

const CHECKS = {
  checks: [
    {
      uuid: 'c1',
      kind: 'check',
      finishedAt: '2026-12-13T10:00:00Z',
      answers: [
        {
          unit: U.mult,
          lesson: { code: 'trouver-le-pgcd', title: 'Trouver le PGCD' },
          content: { question: { statement: 'Trouve un diviseur commun de $18$ et $24$.' } },
          result: 'ok',
        },
        {
          unit: U.mult,
          lesson: null,
          content: { question: { statement: 'Quel est le plus grand diviseur commun de $12$ et $18$ ?' } },
          result: 'retry',
        },
        {
          unit: U.mult,
          lesson: null,
          content: {
            statement: { content: 'On donne $N = 180$.' },
            question: { statement: 'Décompose $N$ en produit de facteurs premiers.' },
          },
          result: 'unsure',
        },
        {
          unit: U.pow,
          lesson: null,
          content: { question: { statement: 'Écris $10^{-3}$ sous forme décimale.' } },
          result: 'ok',
        },
        {
          unit: U.thales,
          lesson: null,
          content: { question: { statement: 'Les droites $(BC)$ et $(DE)$ sont parallèles. Calcule $AD$.' } },
          result: 'retry',
        },
      ],
    },
    {
      uuid: 'p1',
      kind: 'point',
      finishedAt: '2026-12-15T17:00:00Z',
      answers: [
        {
          unit: U.thales,
          lesson: null,
          content: { question: { statement: 'Calcule $\\dfrac{3}{4}\\times 8$.' } },
          result: 'ok',
        },
      ],
    },
  ],
};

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

async function wire(ctx, server, role) {
  // the flag, for this browser only
  await ctx.route('**/src/config/features.js*', async (route) => {
    const res = await route.fetch();
    const body = (await res.text()).replace('compass: false', 'compass: true');
    await route.fulfill({ response: res, body });
  });
  await ctx.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname.replace(/^.*\/api\/v1/, '');
    const method = req.method();
    if (method === 'OPTIONS') return json(route, {});
    let body = null;
    try {
      body = req.postDataJSON();
    } catch {
      body = null;
    }
    server.calls.push({ method, path, body });
    if (path === '/auth/me') {
      const user =
        role === 'parent'
          ? {
              id: 77,
              name: 'Claire Martin',
              firstName: 'Claire',
              lastName: 'Martin',
              role: 'parent',
              roles: ['parent'],
              email: 'parent@example.test',
              emailVerified: true,
              email_verified_at: '2026-09-01T00:00:00Z',
              nameComplete: true,
            }
          : {
              id: 9581,
              name: 'Lucas Martin',
              firstName: 'Lucas',
              lastName: 'Martin',
              role: 'student',
              roles: ['student'],
              email: 'eleve@example.test',
              email_verified_at: '2026-09-01T00:00:00Z',
              emailVerified: true,
              nameComplete: true,
              level: '3e',
              grade: '3e',
            };
      return json(route, { success: true, user });
    }
    if (path === '/plan' && method === 'GET') return json(route, { success: true, plan: payload(server) });
    if (path === '/plan' && method === 'PUT') {
      if (body.minutes) server.minutes = body.minutes;
      if (body.weekdays) server.weekdays = body.weekdays;
      if ('test' in body) server.test = body.test;
      return json(route, { success: true, plan: payload(server) });
    }
    if (path === '/plan/controle' && method === 'POST') {
      server.test = { unit: body.unit, on: add(TODAY, { tomorrow: 1, soon: 3, next_week: 7 }[body.when]) };
      return json(route, { success: true, plan: payload(server) });
    }
    if (path === '/plan/sessions' && method === 'POST') {
      if (server.mode === 'missed') server.mode = 'session';
      return json(route, { success: true, plan: payload(server) });
    }
    if (path === '/plan/sessions/done') {
      if (STEPS[server.minutes].some((x) => x.kind === 'point'))
        return json(route, { success: false, code: 'plan_point_required', message: 'Le point d’abord.' }, 409);
      server.mode = 'done';
      return json(route, { success: true, plan: payload(server) });
    }
    if (path === '/plan/defer') {
      server.deferred = body.to;
      server.movedFrom = add(TODAY, -2); // the missed session leaves its day
      server.mode = 'rest';
      return json(route, { success: true, plan: payload(server) });
    }
    if (path === '/me/tours') return json(route, { success: true, eligible: false, tours: {} });
    if (path === '/compass/detail') return json(route, { success: true, ...CHECKS });
    if (path === '/compass') return json(route, { success: true, compass: { enabled: true } });
    if (path === '/parent/children')
      return json(route, { success: true, children: [{ id: 5, firstName: 'Lina', grade: '3e' }] });
    if (path === '/parent/children/5/plan') {
      const p = payload(server);
      return json(route, {
        success: true,
        child: { id: 5 },
        plan: {
          minutes: p.minutes,
          weekdays: p.weekdays,
          test: p.test,
          week: p.week,
          now: { state: p.now.state, unit: p.now.unit, nextOn: p.now.nextOn },
        },
      });
    }
    if (path === '/parent/children/5/compass') return json(route, { success: true, child: { id: 5 }, ...CHECKS });
    if (path.startsWith('/parent/children/5/report'))
      return json(route, {
        success: true,
        report: { time: { activeDays: 2, studySeconds: 3900 }, mastered: { count: 1 } },
      });
    if (path === '/parent/children/5/readiness') {
      return json(route, {
        success: true,
        readiness: {
          grade: '3e',
          exam: { date: '2027-06-28', daysLeft: 194 },
          summary: { ready: 0, almost: 2, to_work: 1, not_seen: 9, not_measured: 1, coming: 0, total: 13 },
          units: [
            { code: U.mult.code, title: U.mult.title, state: 'to_work', weakPoints: [] },
            { code: 'developper-et-factoriser', title: 'Développer et factoriser', state: 'almost', weakPoints: [] },
            { code: 'resoudre-des-equations', title: 'Résoudre des équations', state: 'almost', weakPoints: [] },
            { code: U.pow.code, title: U.pow.title, state: 'not_measured', weakPoints: [] },
          ],
          next: {
            code: U.mult.code,
            title: U.mult.title,
            weakPoints: [{ title: 'Trouver le plus grand diviseur commun' }],
          },
        },
      });
    }
    return json(route, { success: true, data: [] });
  });
}

async function open(browser, server, role, size) {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem('token', 'qa-fake-token');
    } catch {
      /* noop */
    }
  });
  await wire(ctx, server, role);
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

/** No text of the plan's screens is cut by its box (ellipsis aside) and nothing leaves the stage. */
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
      if (cs.textOverflow === 'ellipsis' || cs.webkitLineClamp !== 'none' || el.closest('.katex')) continue; // a formula keeps a hidden copy
      if (el.scrollWidth > el.clientWidth + 2 && cs.overflow === 'hidden')
        bad.push(`cut: ${el.tagName}.${el.className}`);
    }
    for (const box of document.querySelectorAll('.pt-berth, .pt-sheet'))
      if (box.scrollHeight > box.clientHeight + 2) bad.push(`${box.className} overflows`);
    return bad;
  });

/** « Bonjour ! ▶ Entrer » (HubWelcome): his first gesture, once per visit. */
async function enter(page) {
  await page.waitForTimeout(600);
  const b = page.locator('[data-hub-welcome] button');
  if (await b.count())
    await b
      .first()
      .click()
      .catch(() => {});
}

async function shot(page, name, { scroll = true } = {}) {
  await page.waitForTimeout(1300);
  if (scroll) check(await noScroll(page), `${name}: nothing scrolls`);
  const cut = await clipped(page);
  check(cut.length === 0, `${name}: nothing is cut${cut.length ? ' — ' + cut.slice(0, 3).join(' | ') : ''}`);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log('shot', `${OUT}/${name}.png`);
}

const browser = await chromium.launch();
const t0 = Date.now();
try {
  const STUDENT = { width: 1366, height: 768 };

  // ── 1. « Aujourd'hui » in its five states ──
  for (const mode of ['session', 'done', 'missed', 'rest', 'notReady']) {
    const server = freshState(mode === 'notReady' ? 'session' : mode);
    if (mode === 'notReady') server.ready = false;
    const { ctx, page } = await open(browser, server, 'student', STUDENT);
    await page.goto(`${BASE}/espace`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-home-board-state]', { timeout: 60000 });
    await enter(page);
    const state = await page.getAttribute('[data-home-board-state]', 'data-home-board-state');
    check(state === mode, `home: the board says « ${mode} » (${state})`);
    if (mode === 'session') {
      check((await page.locator('[data-home-plan-start]').count()) === 1, 'home session: ONE « Commencer »');
      check((await page.locator('[data-home-lesson]').count()) >= 1, 'home session: his lesson stays one tap away');
      check(
        (await page.locator('[data-home-session]').count()) === 3,
        'home session: the week is three buoys',
      );
    }
    if (mode === 'missed') {
      check(await page.locator('[data-home-plan-defer]').isVisible(), 'home missed: « Plutôt … » is offered');
    }
    if (mode === 'rest')
      check(
        (await page.locator('.pt-go[data-home-lesson]').count()) === 1,
        'home rest: « Continuer » is the main button',
      );
    if (mode === 'notReady')
      check(
        (await page.locator('[data-home-plan-boussole]').count()) === 1,
        'home not ready: ONE key to « Ma boussole »',
      );
    await shot(page, `home-${mode}`);
    if (mode === 'missed') {
      await page.click('[data-home-plan-defer]');
      await page.waitForFunction(
        () => document.querySelector('[data-home-board-state]')?.dataset.homeBoardState === 'rest',
      );
      const defer = server.calls.find((c) => c.path === '/plan/defer');
      check(
        defer?.body?.to === add(TODAY, 1),
        `home missed: « Plutôt jeudi » asks the server for a free day (${defer?.body?.to})`,
      );
      await shot(page, 'home-missed-deferred');
    }
    await ctx.close();
  }

  // the plan failing leaves the old home
  {
    const server = freshState();
    const { ctx, page } = await open(browser, server, 'student', STUDENT);
    await ctx.route('**/api/v1/plan', (route) => json(route, { success: false }, 500));
    await page.goto(`${BASE}/espace`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-home-today]', { state: 'attached', timeout: 60000 });
    await enter(page);
    check(
      (await page.locator('[data-home-board-state]').count()) === 0,
      'home: a failing /plan leaves the home as it was',
    );
    await shot(page, 'home-plan-failed');
    await ctx.close();
  }

  // ── 2. « Ton plan » ──
  const server = freshState('session');
  const { ctx, page } = await open(browser, server, 'student', STUDENT);
  await page.goto(`${BASE}/espace`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-home-plan-open]', { timeout: 60000 });
  await enter(page);
  await page.click('[data-home-plan-open]');
  await page.waitForSelector('[data-plan-state="session-ready"]');
  check((await page.locator('[data-plan-dep]').count()) === 3, 'plan: three next departures');
  check((await page.locator('[data-plan-step]').count()) === 3, 'plan: 15 min, three steps');
  check((await page.locator('[data-plan-brevet]').count()) === 1, 'plan: the strip to the brevet');
  await shot(page, 'plan');

  // minutes
  await page.click('[data-plan-len="30"]');
  await page.waitForFunction(() => document.querySelectorAll('[data-plan-step]').length === 4);
  check(
    server.calls.some((c) => c.method === 'PUT' && c.body?.minutes === 30),
    'plan: 30 min is sent, the steps redraw from the answer (4)',
  );
  await shot(page, 'plan-30min');
  await page.click('[data-plan-len="5"]');
  await page.waitForFunction(() => document.querySelectorAll('[data-plan-step]').length === 1);
  check(true, 'plan: 5 min, one step');
  await page.click('[data-plan-len="15"]');
  await page.waitForFunction(() => document.querySelectorAll('[data-plan-step]').length === 3);

  // move a day: Saturday (6) → Friday (5)
  await page.click('[data-plan-day="5"]');
  check(
    (await page.textContent('[data-plan-say]')).includes('Touche d’abord'),
    'plan: a free day first asks for a session day',
  );
  await page.click('[data-plan-day="6"]');
  await shot(page, 'plan-day-picked');
  await page.click('[data-plan-day="5"]');
  await page.waitForFunction(() => document.querySelector('[data-plan-day="5"]')?.dataset.planDayPlanned === '1');
  const put = server.calls.filter((c) => c.method === 'PUT' && c.body?.weekdays).pop();
  check(
    JSON.stringify(put?.body?.weekdays) === '[1,3,5]',
    `plan: the session moves, weekdays sent ${JSON.stringify(put?.body?.weekdays)}`,
  );
  await shot(page, 'plan-day-moved');

  // a test: « J'ai un contrôle bientôt » opens the ONE door, « Contrôle demain ? » (/espace/controle)
  await page.click('[data-plan-test]');
  await page.waitForSelector('[data-eve-board]', { timeout: 60000 });
  check((await page.locator('[data-eve-unit]').count()) === 13, 'test: the door lists the thirteen chapters of 3e');
  await page.click(`[data-eve-unit="${U.thales.code}"]`);
  check(
    (await page.locator('[data-eve-when]').count()) === 3,
    'test: three answers to « C’est pour quand ? », no date',
  );
  await shot(page, 'plan-test-panel');
  await page.click('[data-eve-when="soon"]');
  await page.waitForSelector('[data-plan-flag]', { timeout: 60000 });
  check(
    server.test?.unit === U.thales.code && server.test?.on === add(TODAY, 3),
    'test: « dans 2 ou 3 jours » is sent, back on the board a flag on its day',
  );
  await shot(page, 'plan-test-set');
  await page.click('[data-plan-test]');
  await page.waitForSelector('[data-eve-cancel]', { timeout: 60000 });
  await page.click('[data-eve-cancel]');
  await page.waitForFunction(() => !document.querySelector('[data-eve-noted]'));
  check(server.test === null, 'test: « Annuler ce contrôle » sends null');
  await page.goto(`${BASE}/espace/plan`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-plan-state="session-ready"]', { timeout: 60000 });

  // the parent's view
  await page.click('[data-plan-parent]');
  await page.waitForSelector('[data-plan-question]');
  check((await page.locator('[data-plan-question]').count()) === 4, 'detail: four questions a page');
  check(
    (await page.textContent('[data-plan-parent-panel]')).includes('jamais ce que tu as tapé'),
    'detail: the sentence about what the parent sees',
  );
  await shot(page, 'plan-detail');
  await page.click('[data-plan-pager] button:last-child');
  await shot(page, 'plan-detail-page2');
  await page.click('[data-plan-parent-close]');

  // start, the session step by step (15 min: lesson, practice, point)
  await page.click('[data-plan-start]');
  await page.waitForSelector('[data-plan-state="session"]');
  check(
    server.calls.some((c) => c.path === '/plan/sessions' && c.body?.minutes === 15),
    'session: « Commencer » starts it on the server',
  );
  await shot(page, 'session-1');
  await page.click('[data-plan-step-go="lesson"]');
  await page.waitForURL(/thales-configuration-papillon/);
  check(true, 'session: « Jouer la leçon » opens the lesson');
  await page.goto(`${BASE}/espace/plan`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-plan-step-go="practice"]', { timeout: 60000 });
  check(true, 'session: back on the plan, the next station is current');
  await shot(page, 'session-2');
  await page.click('[data-plan-step-go="practice"]');
  await page.waitForURL(/\/espace\/pratique\/thales-configuration-papillon/);
  check(true, 'session: « M’entraîner » opens the practice of that lesson');
  await page.goto(`${BASE}/espace/plan`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-plan-step-go="point"]', { timeout: 60000 });
  await shot(page, 'session-3');
  await page.click('[data-plan-step-go="point"]');
  await page.waitForURL(/\/espace\/boussole\?point=thales-et-triangles-semblables/);
  check(true, 'session: « Faire le point » opens the boussole on the chapter');
  // the boussole marks the session done and comes back with ?fait=1
  server.mode = 'done';
  await page.goto(`${BASE}/espace/plan?fait=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-plan-state="done"]', { timeout: 60000 });
  check((await page.getAttribute('[data-plan-count]', 'data-plan-count')) === '2/3', 'done: a star fills (2 sur 3)');
  await shot(page, 'session-done');
  await ctx.close();

  // ?go=1 from the home's « Commencer », and a session without a point ends by itself
  {
    const s2 = freshState('session');
    s2.minutes = 30;
    STEPS.alt = STEPS[30];
    const { ctx: c2, page: p2 } = await open(browser, s2, 'student', STUDENT);
    STEPS[30] = STEPS[30].filter((x) => x.kind !== 'point');
    await p2.goto(`${BASE}/espace`, { waitUntil: 'domcontentloaded' });
    await p2.waitForSelector('[data-home-plan-start]', { timeout: 60000 });
    await enter(p2);
    await p2.click('[data-home-plan-start]');
    await p2.waitForSelector('[data-plan-state="session"]', { timeout: 60000 });
    check(
      s2.calls.some((c) => c.path === '/plan/sessions'),
      '?go=1: the session starts at once',
    );
    check(!p2.url().includes('go=1'), '?go=1 is taken off the address');
    for (const kind of ['lesson', 'practice', 'game']) {
      await p2.click(`[data-plan-step-go="${kind}"]`);
      await p2.waitForTimeout(800);
      await p2.goto(`${BASE}/espace/plan`, { waitUntil: 'domcontentloaded' });
      await p2.waitForSelector('[data-plan-board]', { timeout: 60000 });
    }
    await p2.waitForSelector('[data-plan-state="done"]', { timeout: 15000 });
    check(
      s2.calls.some((c) => c.path === '/plan/sessions/done'),
      'no point: every station gone to, the session is marked done',
    );
    await shot(p2, 'session-no-point-done');
    STEPS[30] = STEPS.alt;
    await c2.close();
  }

  // not ready
  {
    const s3 = freshState('session');
    s3.ready = false;
    const { ctx: c3, page: p3 } = await open(browser, s3, 'student', STUDENT);
    await p3.goto(`${BASE}/espace/plan`, { waitUntil: 'domcontentloaded' });
    await p3.waitForSelector('[data-plan-state="notReady"]', { timeout: 60000 });
    check((await p3.locator('[data-plan-boussole]').count()) === 1, 'plan not ready: ONE « Faire ma boussole »');
    await shot(p3, 'plan-not-ready');
    await c3.close();
  }

  // ── 3. the parent ──
  const PHONE = { width: 390, height: 844 };
  const s4 = freshState('session');
  const { ctx: c4, page: p4 } = await open(browser, s4, 'parent', PHONE);
  await p4.goto(`${BASE}/parent`, { waitUntil: 'domcontentloaded' });
  await p4.waitForSelector('[data-parent-plan]', { timeout: 60000 });
  check(
    (await p4.getAttribute('[data-parent-plan]', 'data-parent-plan')) === '1/3',
    'parent: « Cette semaine : 1 séance sur 3 »',
  );
  await shot(p4, 'parent-today', { scroll: false });
  await p4.goto(`${BASE}/parent/chapitres`, { waitUntil: 'domcontentloaded' });
  await p4.waitForSelector('[data-parent-detail-link]', { timeout: 60000 });
  await shot(p4, 'parent-chapters', { scroll: false });
  await p4.click('[data-parent-detail-link]');
  await p4.waitForSelector('[data-parent-answer]');
  check(
    (await p4.locator('[data-parent-check]').first().getAttribute('data-parent-check')) === 'point',
    'parent detail: newest check first',
  );
  check((await p4.locator('[data-parent-answer]').count()) === 6, 'parent detail: every question and its result');
  check(
    (await p4.textContent('[data-parent-questions-lead]')).includes('jamais ce que Lina a écrit'),
    'parent detail: never what he wrote',
  );
  await shot(p4, 'parent-detail', { scroll: false });
  await p4.screenshot({ path: `${OUT}/parent-detail-full.png`, fullPage: true });
  await c4.close();
} catch (e) {
  fails.push(`the walk stopped: ${String(e.message).split('\n')[0]}`);
  console.log('FAIL', `the walk stopped: ${String(e.message).split('\n')[0]}`);
  console.log(String(e.message).split('\n').slice(0, 8).join('\n'));
} finally {
  const ce = [...new Set(consoleErrors)];
  check(ce.length === 0, `no console error${ce.length ? ' — ' + ce.slice(0, 3).join(' | ') : ''}`);
  console.log(`walk study-plan: ${oks} ok, ${fails.length} FAIL, ${Math.round((Date.now() - t0) / 1000)} s`);
  if (fails.length) {
    console.log('failed:\n  - ' + fails.join('\n  - '));
    process.exitCode = 1;
  }
  await browser.close();
}
