// THE PRIVATE LINK `/p/<token>` SHOWS WHAT THE PARENT'S ACCOUNT SHOWS (PARENT_SPACE.md §2, §4ter; 2026-12-13), and the
// student's « Ce que voit ton parent » shows exactly the same. The server is DOUBLED in the browser (Playwright
// `route`), with the shapes of apps/api ParentLinkController / StudentFamilyController / ParentReportService::week().
//   E2E_BASE=http://localhost:<port> node apps/web/e2e/parent-link-pages.mjs <outDir>
// The link at 390×844 (phone first), the student at 1366×768. A screenshot per moment; every screen is checked for
// width overflow and console errors.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const OUT = process.argv[2] || `${tmpdir()}/parent-link-pages`;
mkdirSync(OUT, { recursive: true });
const TOKEN = 'A'.repeat(32);

let oks = 0;
const fails = [];
const errors = [];
const check = (cond, msg) => {
  if (cond) oks += 1;
  else fails.push(msg);
  console.log(cond ? 'ok  ' : 'FAIL', msg);
  return cond;
};

/* ---------------- the doubled server ---------------- */
const days = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'].map((date, i) => ({
  date, studySeconds: [1800, 0, 1500, 1200, 0, 900, 0][i], gameSeconds: i === 2 ? 600 : 0, otherSeconds: 0, idleSeconds: 0, awaySeconds: i === 3 ? 240 : 0, leaves: i === 3 ? 2 : 0,
}));
const REPORT = {
  weekStart: '2026-12-07',
  weekEnd: '2026-12-13',
  weeksBack: 0,
  time: { days, bySurface: {}, studySeconds: 5400, gameSeconds: 600, otherSeconds: 0, idleSeconds: 0, awaySeconds: 240, leaves: 2, activeDays: 4 },
  practice: { answered: 12, correct: 9, partial: 1 },
  lessons: { worked: 2, completed: 1, items: [
    { code: 'trouver-le-pgcd', title: 'Trouver le PGCD', completedThisWeek: true, completed: true },
    { code: 'thales-configuration-papillon', title: 'Thalès : la configuration papillon', completedThisWeek: false, completed: false },
  ] },
  mastered: {
    count: 2,
    items: [
      { code: '3e_trouver-le-pgcd_P1', title: 'Déterminer le PGCD de deux entiers par l’algorithme des soustractions successives', lessonTitle: 'Trouver le PGCD' },
      { code: '3e_trouver-le-pgcd_P2', title: 'Utiliser l’algorithme d’Euclide pour calculer un PGCD', lessonTitle: 'Trouver le PGCD' },
    ],
    lessons: [{ title: 'Trouver le PGCD', count: 2, total: 4 }],
  },
  lastSeenAt: '2026-12-12T17:00:00+00:00',
  sessions: { done: 2, total: 3 },
  planWeek: {
    startedOn: null,
    items: [
      { date: '2026-12-07', state: 'done', reason: null, unit: { code: 'multiples-et-diviseurs', title: 'Multiples et diviseurs' } },
      { date: '2026-12-09', state: 'done', reason: 'test', unit: { code: 'thales-et-triangles-semblables', title: 'Thalès et triangles semblables' } },
      { date: '2026-12-12', state: 'missed', reason: null, unit: null },
    ],
  },
  headline: {
    case: 'some',
    subject: 'Lucas : 2 séances sur 3 cette semaine',
    verdict: 'Lucas a fait 2 séances sur 3, et a travaillé 4 jours en tout cette semaine.',
    planNote: null,
    revision: 'Lucas a révisé son contrôle de Thalès et triangles semblables.',
    say: 'J’ai vu que tu as révisé ton contrôle de Thalès et triangles semblables.',
  },
};
const WEAK = 'Appliquer la propriété de Thalès dans une configuration papillon';
const READINESS = {
  grade: '3e',
  exam: { date: '2027-06-28', daysLeft: 197 },
  classPosition: null,
  summary: { ready: 1, almost: 1, to_work: 1, not_seen: 2, not_measured: 1, coming: 1, total: 7 },
  units: [
    { code: 'multiples-et-diviseurs', title: 'Multiples et diviseurs', state: 'ready', weakPoints: [] },
    { code: 'thales-et-triangles-semblables', title: 'Thalès et triangles semblables', state: 'to_work', weakPoints: [{ code: '3e_thales-configuration-papillon_P2', title: WEAK, status: 'gap' }] },
    { code: 'developper-et-factoriser', title: 'Développer et factoriser', state: 'almost', weakPoints: [] },
    { code: 'puissances', title: 'Puissances et racine carrée', state: 'not_measured', weakPoints: [] },
    { code: 'fonctions', title: 'La notion de fonction', state: 'not_seen', weakPoints: [] },
    { code: 'trigo', title: 'Trigonométrie', state: 'not_seen', weakPoints: [] },
    { code: 'algo', title: 'Algorithmique', state: 'coming', weakPoints: [] },
  ],
  next: { unitCode: 'thales-et-triangles-semblables', title: 'Thalès et triangles semblables', state: 'to_work', weakPoints: [{ code: '3e_thales-configuration-papillon_P2', title: WEAK, status: 'gap' }] },
};
const PLAN = { minutes: 15, weekdays: [1, 3, 6], test: null, week: { from: '2026-12-07', to: '2026-12-13', done: 2, total: 3, sessions: [] }, now: { state: 'rest', unit: null, nextOn: '2026-12-14' } };
const CHECKS = {
  checks: [
    { uuid: 'c1', kind: 'check', finishedAt: '2026-12-08T17:00:00+00:00', answers: [
      { unit: { code: 'multiples-et-diviseurs', title: 'Multiples et diviseurs' }, lesson: { code: 'trouver-le-pgcd' }, content: { question: { statement: 'Quel est le PGCD de $12$ et $18$ ?' } }, result: 'ok' },
      { unit: { code: 'thales-et-triangles-semblables', title: 'Thalès et triangles semblables' }, lesson: { code: 'thales-configuration-papillon' }, content: { question: { statement: 'Calcule la longueur $AB$.' } }, result: 'retry' },
    ] },
  ],
};
const PROGRESS = {
  summary: { gradeLessons: 43, gradeLessonsCompleted: 1, progressPercent: 2, lessonsStarted: 2, lessonsCompleted: 1, modulesCompleted: 3, questionsAnswered: 12, correctAnswers: 9, successRate: 75, masteryCounts: { mastered: 2, reinforce: 0, gap: 1, unassessed: 4 } },
  needsSupport: [{ code: '3e_thales-configuration-papillon_P2', title: WEAK, lessonTitle: 'Thalès : la configuration papillon', status: 'gap' }],
  lessons: [
    { code: 'trouver-le-pgcd', title: 'Trouver le PGCD', unitTitle: 'Multiples et diviseurs', grade: '3e', status: 'completed', modulesCompleted: 3, modulesTotal: 3, practice: null, finalTest: null, masteryCounts: {}, learningPoints: [{}, {}, {}, {}].map((_, i) => ({ code: `3e_trouver-le-pgcd_P${i + 1}`, title: `Point ${i + 1}`, status: i < 2 ? 'mastered' : 'unassessed' })) },
    { code: 'thales-configuration-papillon', title: 'Thalès : la configuration papillon', unitTitle: 'Thalès et triangles semblables', grade: '3e', status: 'in_progress', modulesCompleted: 1, modulesTotal: 4, practice: null, finalTest: null, masteryCounts: {}, learningPoints: [{ code: '3e_thales-configuration-papillon_P1', title: 'P1', status: 'unassessed' }, { code: '3e_thales-configuration-papillon_P2', title: WEAK, status: 'gap' }, { code: '3e_thales-configuration-papillon_P3', title: 'P3', status: 'unassessed' }] },
  ],
  timeline: [],
};

const json = (route, body, status = 200) =>
  route.fulfill({ status, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }, body: JSON.stringify(body) });

async function wire(ctx, parentRole = false) {
  await ctx.route('**/api/v1/**', async (route) => {
    const path = new URL(route.request().url()).pathname.replace(/^.*\/api\/v1/, '');
    if (route.request().method() === 'OPTIONS') return json(route, {});
    const link = `/parent-link/${TOKEN}`;
    if (path === link) return json(route, { success: true, child: { firstName: 'Lucas', lastName: 'Martin', grade: '3e' }, pinSet: true, unlocked: true });
    if (path === `${link}/report` || path === '/student/parents/report') return json(route, { success: true, report: REPORT });
    if (path === `${link}/readiness` || path === '/student/parents/readiness') return json(route, { success: true, readiness: READINESS });
    if (path === `${link}/plan`) return json(route, { success: true, plan: PLAN });
    if (path === '/plan') return json(route, { success: true, plan: { enabled: true, ready: true, ...PLAN } });
    if (path === `${link}/compass` || path === '/compass/detail') return json(route, { success: true, ...CHECKS });
    if (path === `${link}/progress` || path === '/student/parents/progress') return json(route, { success: true, progress: PROGRESS });
    if (path === '/parent/children') return json(route, { success: true, children: [{ id: 5, firstName: 'Lucas', grade: '3e' }] });
    if (path === '/parent/children/5/progress') return json(route, { success: true, child: { id: 5 }, progress: PROGRESS });
    if (path === '/parent/children/5/readiness/thales-et-triangles-semblables') {
      return json(route, { success: true, unit: { ...READINESS.units[1], known: [{ code: '3e_thales-configuration-papillon_P1', title: 'P1 technique', status: 'mastered' }], missing: [{ code: '3e_thales-configuration-papillon_P2', title: WEAK, status: 'gap' }], notMeasured: [{ code: 'x', title: 'P3', status: 'unassessed' }] } });
    }
    if (path === '/auth/me' && parentRole) {
      return json(route, { success: true, user: { id: 77, name: 'Claire Martin', firstName: 'Claire', lastName: 'Martin', role: 'parent', roles: ['parent'], email: 'parent@example.test', emailVerified: true, email_verified_at: '2026-09-01T00:00:00Z', nameComplete: true } });
    }
    if (path === '/auth/me') {
      return json(route, { success: true, user: { id: 9581, name: 'Lucas Martin', firstName: 'Lucas', lastName: 'Martin', role: 'student', roles: ['student'], email: 'eleve@example.test', email_verified_at: '2026-09-01T00:00:00Z', emailVerified: true, nameComplete: true, level: '3e', grade: '3e' } });
    }
    if (path === '/me/tours') return json(route, { success: true, eligible: false, tours: {} });
    return json(route, { success: true, data: [] });
  });
}

async function open(browser, size, student = false, parentRole = false) {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, locale: 'fr-FR', timezoneId: 'Europe/Paris' });
  if (student || parentRole) await ctx.addInitScript(() => { try { localStorage.setItem('token', 'qa-fake-token'); } catch { /* noop */ } });
  await wire(ctx, parentRole);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/favicon|fonts|ERR_|Failed to load resource/.test(m.text()) && errors.push(m.text().slice(0, 200)));
  return { ctx, page };
}

const shot = async (page, name) => {
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(overflow <= 1, `${name}: nothing wider than the screen (${overflow}px)`);
};
const visibleText = (page) => page.evaluate(() => document.body.innerText);

const browser = await chromium.launch();
try {
  /* ── the private link, on a phone ── */
  const { page } = await open(browser, { width: 390, height: 844 });
  await page.goto(`${BASE}/p/${TOKEN}`);
  await page.waitForSelector('[data-reader-home]', { timeout: 60000 });
  const verdict = await page.textContent('[data-parent-today] h1');
  check(verdict.trim() === REPORT.headline.verdict, `the link opens on the week's sentence of the email (« ${verdict.trim()} »)`);
  check((await page.textContent('[data-test-revision]')).includes('a révisé son contrôle de Thalès'), 'the test-eve sentence is said');
  check((await page.getAttribute('[data-parent-plan]', 'data-parent-plan')) === '2/3', 'the sessions line counts 2 of 3');
  check((await page.textContent('[data-next-lesson]')).includes('Thalès : la configuration papillon'), 'the next point is the LESSON’s title');
  const home = await visibleText(page);
  check(!home.includes(WEAK), 'no technical statement on the home');
  check((await page.locator('[data-chapter-groups] [data-group]').count()) === 6, 'the chapters by state, six groups');
  check(!(await page.isVisible('[data-group="not_seen"] [data-unit="fonctions"]')), 'the chapters not seen in class are folded');
  check((await page.locator('[data-link-protect]').count()) === 0, 'a protected link offers no new code');
  await shot(page, '01-link-home');

  await page.click('[data-parent-detail-link]');
  await page.waitForSelector('[data-parent-questions]');
  check((await page.textContent('[data-parent-questions-lead]')).includes('jamais ce que Lucas a écrit'), '« Voir le détail »: the questions, never what he wrote');
  check((await page.locator('[data-parent-answer]').count()) === 2, 'two questions and their result');
  await shot(page, '02-link-detail');
  await page.click('[data-reader-back]');
  await page.waitForSelector('[data-reader-home]');

  await page.click('[data-reader-week-link]');
  await page.waitForSelector('[data-week-report]');
  check((await page.textContent('[data-mastered-lessons]')).includes('2 points sur 4'), 'the week: what was mastered, in lessons and a count');
  check(!(await page.isVisible('[data-week-report] [data-statements] ul')), 'the statements stay behind « Voir le détail »');
  await shot(page, '03-link-week');
  await page.click('[data-week-report] [data-statements] summary');
  check(await page.isVisible('[data-week-report] [data-statements] ul'), '« Voir le détail » opens the statements');
  await page.click('[role="tab"]:nth-child(2)');
  await page.waitForSelector('[data-progress-detail]');
  check((await page.textContent('[data-support-lessons]')).includes('Thalès : la configuration papillon'), 'the progress: what asks for help, by lesson');
  await shot(page, '04-link-progress');
  const reds = await page.evaluate(() => [...document.querySelectorAll('[class*="rose-"],[class*="red-"]')].map((e) => e.className).slice(0, 3));
  check(reds.length === 0, `no red on the parent's pages (${reds.join(' | ')})`);

  /* ── the student sees exactly the same ── */
  const { page: st } = await open(browser, { width: 1366, height: 768 }, true);
  await st.goto(`${BASE}/espace/profil/parent`);
  await st.waitForSelector('[data-reader-home]', { timeout: 60000 });
  check((await st.textContent('[data-parent-today] h1')).trim() === verdict.trim(), 'the student reads the same sentence as the reader of the link');
  check((await st.getAttribute('[data-parent-plan]', 'data-parent-plan')) === '2/3', 'the student sees the same sessions line');
  check((await st.locator('[data-chapter-groups] [data-group]').count()) === 6, 'the student sees the same chapters');
  await shot(st, '05-student-view');

  /* ── the parent's account: one chapter, in the lesson's words ── */
  const { page: pa } = await open(browser, { width: 390, height: 844 }, false, true);
  await pa.goto(`${BASE}/parent/chapitres/thales-et-triangles-semblables`);
  await pa.waitForSelector('[data-lesson-group]', { timeout: 60000 });
  const chapter = await visibleText(pa);
  check(chapter.includes('Thalès : la configuration papillon') && chapter.includes('1 point sur 3'), 'a chapter lists its LESSONS and a count');
  check(!chapter.includes(WEAK), 'the chapter hides the technical statements');
  await shot(pa, '06-account-chapter');
} catch (e) {
  fails.push(`crash: ${e.message}`);
  console.log('CRASH', e);
} finally {
  await browser.close();
}
check(errors.length === 0, `no console error (${errors.slice(0, 3).join(' | ')})`);
console.log(`\n${oks} ok, ${fails.length} failed — screenshots in ${OUT}`);
process.exit(fails.length ? 1 : 0);
