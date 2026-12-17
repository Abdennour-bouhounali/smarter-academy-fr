// « BREVET BLANC » AND THE COUNTDOWN (owner's map, 2026-12-13: « Espace brevet: … a countdown to 28 June. Mock exams by
// April. »). The server is DOUBLED in the browser (Playwright `page.route`): the student, his class set (`GET /compass`),
// the brevet's date (`GET /student/parents/readiness`), and the practice engine, whose posts are recorded.
//   E2E_BASE=http://localhost:<port> node apps/web/e2e/brevet-blanc.mjs <outDir>
// 1366×768. A whole sitting: start, hide the clock, leave, reload and resume exactly there, the advised time running out
// (no failure), the hand-in, the result in the brevet's shape, a correction read. Then the lesson's « Espace brevet » with
// its countdown and its door here.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const OUT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : `${tmpdir()}/brevet-blanc`;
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

const SEEN = ['multiples-et-diviseurs', 'developper-et-factoriser', 'thales-et-triangles-semblables', 'resoudre-des-equations'];
const server = { calls: [] };
const json = (route, body, status = 200) =>
  route.fulfill({ status, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(body) });

async function wire(ctx) {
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
          id: 9583,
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
        },
      });
    if (path === '/compass')
      return json(route, { success: true, compass: { enabled: true, grade: '3e', profile: { units: SEEN }, active: null, last: null } });
    if (path === '/student/parents/readiness')
      return json(route, { success: true, readiness: { grade: '3e', exam: { date: '2027-06-28', daysLeft: 197 }, units: [] } });
    if (path === '/plan') return json(route, { success: false, message: 'Pas de plan.' }, 404);
    if (path === '/me/tours') return json(route, { success: true, eligible: false, tours: {} });
    if (/\/lessons\/[^/]+\/practice\/sessions$/.test(path) && method === 'POST')
      return json(route, { success: true, resumed: false, session: { id: body?.sessionId, level: body?.level } }, 201);
    if (/\/practice\/sessions\/[^/]+\/(questions|answers|exercise-completions|complete)$/.test(path))
      return json(route, { success: true, attempt: { uuid: body?.attemptUuid }, outcome: 'correct' });
    return json(route, { success: true, data: [] });
  });
}

const noScroll = (page) =>
  page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1 && document.documentElement.scrollWidth <= window.innerWidth + 1);
const railShown = (page) =>
  page.evaluate(() => {
    const rail = document.querySelector('.sa-workspace-sidebar');
    return Boolean(rail) && getComputedStyle(rail).display !== 'none' && rail.getBoundingClientRect().width > 40;
  });
/** Nothing of the stage's panels leaves the window, and no Fit box is cut. */
const cut = (page) =>
  page.evaluate(() => {
    const bad = [];
    for (const el of document.querySelectorAll('.pt-bb-paper, .pt-bb-do, .pt-bb-scope, .pt-bb-copy:not([hidden]), .pt-bb-marked, .pt-bb-after, .pt-bb-foot, .pt-bb-bar, .pt-bb-pips, .pt-br-side, .pt-br-stairs li > *, .pt-cd')) {
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > window.innerWidth + 1 || r.bottom > window.innerHeight + 1)) bad.push(`leaves: ${el.className}`);
    }
    for (const card of document.querySelectorAll('.pt-cd, .pt-bb-after, .pt-bb-paper, .pt-bb-marked, .pt-br-sheet strong')) {
      const r = card.getBoundingClientRect();
      for (const el of card.querySelectorAll('*')) {
        const c = el.getBoundingClientRect();
        if (c.width && (c.right > r.right + 1 || c.left < r.left - 1)) bad.push(`out of its card: ${el.className || el.tagName}`);
      }
    }
    for (const el of document.querySelectorAll('.pt-bb-copy:not([hidden]) [data-di-fitbox]')) {
      const inner = el.firstElementChild;
      if (inner && inner.getBoundingClientRect().height > el.getBoundingClientRect().height + 2) bad.push('a Fit box is cut');
    }
    return bad;
  });

async function shot(page, name) {
  await page.waitForTimeout(1200);
  check(await noScroll(page), `${name}: nothing scrolls`);
  const c = await cut(page);
  check(c.length === 0, `${name}: nothing is cut${c.length ? ' — ' + c.join(' | ') : ''}`);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log('shot', `${OUT}/${name}.png`);
}

/** Answers every box of the sheet on screen: the first choice, else a number typed. */
async function answerVisible(page) {
  const sheet = page.locator('[data-brevet-sheet]:not([hidden])');
  const fields = sheet.locator('[data-xs-field]');
  const n = await fields.count();
  let done = 0;
  for (let i = 0; i < n; i += 1) {
    const f = fields.nth(i);
    const type = await f.getAttribute('data-xs-type');
    if (type === 'choice') {
      await f.locator('button').first().click();
      done += 1;
    } else {
      const inputs = f.locator('input:visible, [contenteditable="true"]:visible');
      const k = await inputs.count();
      for (let j = 0; j < k; j += 1) {
        await inputs.nth(j).click();
        await page.keyboard.type('12');
      }
      if (k) done += 1;
    }
  }
  return done;
}

const browser = await chromium.launch();
const t0 = Date.now();
try {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => {
    window.__paperFast = true; // the clock runs a minute a second: the advised time is reached in the walk
    try {
      localStorage.setItem('token', 'qa-fake-token');
      localStorage.setItem('u_9583_smarter_launch_kit', JSON.stringify({ lessons: { 'trouver-le-pgcd': { tries: 1 } } }));
    } catch {
      /* noop */
    }
  });
  await wire(ctx);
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

  // ── 1. home ──
  await page.goto(`${BASE}/espace/brevet-blanc`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-brevet-blanc="home"]', { timeout: 90000 });
  await page.waitForSelector('[data-brevet-countdown]', { timeout: 20000 });
  check((await page.textContent('[data-brevet-far]')).includes('28 semaines'), 'the countdown: « dans 28 semaines » (the server’s date)');
  check((await page.textContent('[data-brevet-countdown]')).includes('lundi 28 juin'), 'the countdown names the day: lundi 28 juin');
  await page.waitForSelector('[data-brevet-scope-line="class"]', { timeout: 20000 });
  check((await page.textContent('[data-brevet-scope-line]')).includes('Multiples et diviseurs'), 'by default: the chapters his class has seen');
  check(await railShown(page), 'the page lies beside the nav bar');
  await shot(page, '01-home');

  // ── 2. the sitting ──
  await page.click('[data-brevet-start]');
  await page.waitForSelector('[data-brevet-blanc="sit"]', { timeout: 60000 });
  const tabs = await page.locator('[data-brevet-page]').count();
  check(tabs === 8, `a mini paper of 8 exercises: 4 automatisms, 4 problems (${tabs})`);
  check((await page.locator('[data-brevet-calc="off"]:visible').count()) === 1, 'part 1 says « Sans calculatrice »');
  await shot(page, '02-sit-auto1');
  const a0 = await answerVisible(page);
  check(a0 > 0, `exercise 1 answered (${a0} boxes)`);
  check((await page.locator('[data-brevet-step-mark], .pt-bb-model').count()) === 0, 'no verdict during the sitting');
  await page.click('[data-brevet-clock-hide]');
  check((await page.locator('[data-brevet-clock-show]').count()) === 1, 'the clock can be hidden');
  await page.click('[data-brevet-next]');
  await answerVisible(page);
  await page.click('[data-brevet-page="4"]');
  await page.waitForTimeout(400);
  await shot(page, '03-sit-problem1');
  const tabText = await page.textContent('[data-brevet-page="0"]');

  // ── 3. leave, come back on another visit: exactly where he was ──
  await page.click('[data-brevet-leave]');
  await page.waitForSelector('[data-brevet-resume]');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-brevet-resume]', { timeout: 60000 });
  await shot(page, '04-home-resume');
  await page.click('[data-brevet-resume]');
  await page.waitForSelector('[data-brevet-blanc="sit"]', { timeout: 60000 });
  check((await page.getAttribute('[data-brevet-page="4"]', 'aria-current')) === 'page', 'resumed on the same exercise (problem 1)');
  check((await page.locator('[data-brevet-clock-show]').count()) === 1, 'the clock is still hidden');
  check((await page.textContent('[data-brevet-page="0"]')) === tabText, `his answers are kept (${tabText})`);
  await answerVisible(page);

  // ── 4. the advised time runs out: a calm word, nothing ends ──
  await page.click('[data-brevet-clock-show]');
  await page.waitForSelector('[data-brevet-time-over]', { timeout: 90000 });
  check((await page.locator('[data-brevet-hand]').isEnabled()), 'the time is over and the copy is still his');
  await shot(page, '05-time-over');

  // ── 5. the hand-in ──
  await page.click('[data-brevet-hand]');
  await page.waitForSelector('[data-brevet-empty]');
  check(true, 'the empty exercises are shown once before the hand-in');
  await shot(page, '06-empty-reminder');
  await page.click('[data-brevet-hand]');
  await page.click('[data-brevet-hand-yes]');
  await page.waitForSelector('[data-brevet-blanc="result"]');
  const total = await page.getAttribute('[data-brevet-result]', 'data-brevet-result');
  check(Number(total) >= 0 && Number(total) <= 20, `a mark on 20 (${total})`);
  check((await page.locator('[data-brevet-line]').count()) === 8, 'points per exercise');
  check((await page.locator('[data-brevet-plan]').count()) === 1, 'ONE door to the plan');
  await page.waitForTimeout(1500);
  const starts = server.calls.filter((c) => /\/practice\/sessions$/.test(c.path) && c.method === 'POST');
  const answersPosted = server.calls.filter((c) => /\/answers$/.test(c.path));
  check(starts.length === 3, `one practice copy per answered exercise (${starts.length} sessions)`);
  check(answersPosted.length > 0 && answersPosted.every((c) => c.body?.attemptUuid && c.body?.answer), `the raw answers go to the practice engine (${answersPosted.length})`);
  check(starts.every((c) => [1, 4, 5].includes(c.body?.level)), 'each copy at its exercise’s level');
  await shot(page, '07-result');

  // ── 6. the correction, after the sitting only ──
  await page.click('[data-brevet-correction]');
  await page.waitForSelector('[data-brevet-blanc="correction"]');
  check((await page.locator('.pt-bb-model:visible').count()) > 0, 'the correction shows the model solution');
  await shot(page, '08-correction-auto1');
  await page.click('[data-brevet-correction-page="4"]');
  await shot(page, '09-correction-problem1');
  await page.click('[data-brevet-back]');
  await page.click('[data-brevet-home]');
  await page.waitForSelector('[data-brevet-last]');
  check((await page.locator('[data-brevet-start]').count()) === 1, 'home again: a new paper can start; the last mark is shown');
  await shot(page, '10-home-after');

  // ── 7. the lesson's « Espace brevet »: the countdown and the door ──
  await page.goto(`${BASE}/courses/college/3e/nombres_calculs/trouver-le-pgcd?outil=entrainement`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-brevet-stairs]', { timeout: 90000 });
  await page.waitForSelector('[data-brevet-countdown]', { timeout: 20000 });
  check((await page.locator('[data-brevet-mock-door]').count()) === 1, 'the staircase has the door to the brevet blanc');
  await shot(page, '11-lesson-espace-brevet');
  await page.click('[data-brevet-mock-door]');
  await page.waitForSelector('[data-brevet-blanc="home"]', { timeout: 60000 });
  check(true, 'the door opens the brevet blanc');
} catch (e) {
  fails.push(`crash: ${e.message}`);
  console.log('FAIL crash', e.message);
  console.log(e.stack);
} finally {
  await browser.close();
}
check(consoleErrors.length === 0, `no console error (${consoleErrors.length})`);
console.log(`\n${oks} ok, ${fails.length} FAIL — ${Math.round((Date.now() - t0) / 1000)} s — ${OUT}`);
process.exit(fails.length ? 1 : 0);
