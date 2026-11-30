// LEGACY SMOKE WALK — opens the home and EVERY module page of legacy lessons (the old site's chapters, run verbatim:
// docs/architecture/LEGACY_LESSONS.md) as a signed-in student of the lesson's grade, on a RUNNING dev server of this tree
// (vite + the API), and records per page: uncaught page errors, console errors, failed requests (network failure or an
// HTTP status ≥ 400), the error boundary (« Cette page ne s’affiche pas » / « Cette partie de la page ne s’affiche pas »),
// a page that never rendered (still the waiting screen, or a body without text) and a module shown LOCKED (not a failure:
// the old lesson locks a module until the one before is done — the page still rendered).
//
//   node apps/web/e2e/legacy-smoke.mjs all <outDir>                      # every legacy lesson of the index
//   node apps/web/e2e/legacy-smoke.mjs 6e <outDir>                       # every legacy lesson of one grade
//   node apps/web/e2e/legacy-smoke.mjs angles,thales-3e <outDir>         # a list of codes
//
// Sign-in: LEGACY_SMOKE_TOKENS=<file.json> — {"6e": {"token": "<sanctum token>"}, "5e": …}, one STUDENT per grade (a
// lesson of another grade than the student's is not his). Mint them on a LOCAL database only, e.g. in `php artisan
// tinker`: `$u->createToken('legacy-smoke')->plainTextToken` for a throw-away student of each grade, and delete those
// students afterwards (their progress goes with them). Visiting a page may write the student's progress.
//
// LEGACY_SMOKE_UNLOCK=1 first saves, through the API, the student's progress of each lesson as « every module but the
// last done » (PUT /lessons/{code}/progress, the old ids = the module numbers): the old lesson then OPENS every module
// instead of its lock screen, so each module's own code renders. Use it with throw-away students only.
//
// Env: E2E_BASE (default http://localhost:5173), E2E_API (default http://localhost:8000/api/v1), E2E_SIZE (default
// 1366x768), LEGACY_SMOKE_TIMEOUT (ms per page, default 30000), LEGACY_SMOKE_SHOTS=1 (a screenshot of every page). Writes <outDir>/legacy-smoke.json (every page) and a screenshot of every failing page; prints a
// summary. Exit code 1 when a page failed. One browser, one page, sequential: the machine has 13 GB.
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const [W, H] = (process.env.E2E_SIZE || '1366x768').split('x').map(Number);
const API = process.env.E2E_API || 'http://localhost:8000/api/v1';
const TIMEOUT = Number(process.env.LEGACY_SMOKE_TIMEOUT || 30000);
const UNLOCK = process.env.LEGACY_SMOKE_UNLOCK === '1';
const SHOTS = process.env.LEGACY_SMOKE_SHOTS === '1';
const [which = 'all', OUT = join(ROOT, 'tmp-legacy-smoke')] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const index = readJson(join(ROOT, 'apps/web/src/lessons/lessonIndex.generated.json'));
const catalogue = readJson(join(ROOT, 'packages/core/curriculum/fr/legacy_lessons_2026_2027.json'));
const entryOf = new Map(catalogue.lessons.map((l) => [l.code, l]));
const legacy = (index.lessons ?? index).filter((l) => l.legacy);
const GRADES = ['6e', '5e', '4e', '3e'];
const lessons =
  which === 'all'
    ? legacy
    : GRADES.includes(which)
      ? legacy.filter((l) => l.grade === which)
      : which.split(',').map((code) => legacy.find((l) => l.id === code) ?? (() => { throw new Error(`« ${code} » is not a legacy lesson of the index`); })());

const tokensFile = process.env.LEGACY_SMOKE_TOKENS;
if (!tokensFile) throw new Error('LEGACY_SMOKE_TOKENS=<file.json> is required (see the header)');
const tokens = readJson(tokensFile);

// the old site's LESSON_BASE_PATH: /courses/college/<grade>/<old theme>/<code> (packages/core/curriculum/legacyLessons.js)
const basePath = (e) => `/courses/college/${e.grade}/${e.theme}/${e.code}`;
const BOUNDARY = /Cette (partie de la )?page ne s’affiche pas/;
const LOCKED = /verrouill|Termine d['’]abord|Module (bloqué|fermé)|🔒/i;

const browser = await chromium.launch();
const results = [];
let failedPages = 0;

for (const grade of GRADES) {
  const mine = lessons.filter((l) => l.grade === grade);
  if (!mine.length) continue;
  const token = tokens[grade]?.token;
  if (!token) throw new Error(`no token for ${grade} in ${tokensFile}`);
  const context = await browser.newContext({ viewport: { width: W, height: H }, locale: 'fr-FR' });
  await context.addInitScript((tk) => {
    try { localStorage.setItem('token', tk); } catch { /* private mode */ }
  }, token);
  const page = await context.newPage();
  let current = null; // what the listeners write into
  page.on('pageerror', (e) => current?.pageErrors.push(String(e.message).slice(0, 400)));
  page.on('console', (m) => {
    if (m.type() !== 'error' || !current) return;
    const text = m.text().slice(0, 400);
    // React's development warnings go through console.error: kept apart, they are not a broken page
    (text.startsWith('Warning:') ? current.reactWarnings : current.consoleErrors).push(text);
  });
  page.on('requestfailed', (r) => {
    const f = r.failure()?.errorText ?? '';
    if (current && !/ERR_ABORTED/.test(f)) current.failedRequests.push(`${r.method()} ${r.url()} — ${f}`);
  });
  page.on('response', (r) => {
    if (current && r.status() >= 400) current.failedRequests.push(`${r.request().method()} ${r.url()} — ${r.status()}`);
  });

  for (const lesson of mine) {
    const e = entryOf.get(lesson.id);
    if (UNLOCK) {
      const numbers = lesson.modules.map(([n]) => String(n));
      const res = await fetch(`${API}/lessons/${encodeURIComponent(lesson.id)}/progress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ completedModules: numbers.slice(0, -1), currentModule: Number(numbers.at(-1)), status: 'in_progress', lastActivityAt: new Date().toISOString() }),
      });
      if (!res.ok) console.log(`! ${grade} ${lesson.id}: unlocking failed (${res.status}) — its modules may show locked`);
    }
    const pages = [['home', basePath(e)], ...lesson.modules.map(([n, slug]) => [`module ${n}`, `${basePath(e)}/${slug}`])];
    for (const [i, [label, path]] of pages.entries()) {
      // The lesson's home is a FULL load; its modules are opened INSIDE the app (history + popstate, what a link does):
      // a full load per page would also re-ask the shell's own endpoints, and `GET /billing/status` is limited to 60 a
      // minute. A page that met a 429 anyway is retried once, fully loaded, after a minute.
      for (let attempt = 0; attempt < 2; attempt += 1) {
        current = { grade, code: lesson.id, label, path, pageErrors: [], consoleErrors: [], reactWarnings: [], failedRequests: [], boundary: false, blank: false, locked: false, ms: 0 };
        const t0 = Date.now();
        try {
          const full = i === 0 || attempt > 0;
          // the page's own title (the old LessonIndex and ModuleLayout each render one h1): the sidebar's text alone
          // would change while a lazy module is still loading
          const h1 = () => document.querySelector('main h1, h1')?.innerText?.trim() ?? '';
          const before = full ? '' : await page.evaluate(h1);
          if (full) await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded', timeout: TIMEOUT });
          else {
            await page.evaluate((p) => {
              window.history.pushState({}, '', p);
              window.dispatchEvent(new PopStateEvent('popstate'));
            }, path);
          }
          // rendered = the legacy shell mounted (body[data-legacy-lesson]) with a text of its own (not the page before),
          // or the error boundary
          await page
            .waitForFunction(
              ([re, prev]) => {
                const text = document.body.innerText;
                const title = document.querySelector('main h1, h1')?.innerText?.trim() ?? '';
                return new RegExp(re).test(text) || (document.body.dataset.legacyLesson && title && title !== prev && text.trim().length > 80);
              },
              [BOUNDARY.source, before],
              { timeout: TIMEOUT },
            )
            .catch(() => {});
          await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
          await page.waitForTimeout(400);
          const state = await page.evaluate(() => ({ text: document.body.innerText, title: document.querySelector('main h1, h1')?.innerText?.trim() ?? '', shell: document.body.dataset.legacyLesson ?? null, url: location.pathname }));
          current.title = state.title;
          current.boundary = BOUNDARY.test(state.text);
          current.blank = !current.boundary && (!state.shell || !state.title || state.text.trim().length < 80 || (!full && state.title === before));
          current.locked = LOCKED.test(state.text);
          if (state.url !== path) current.redirectedTo = state.url;
        } catch (error) {
          current.pageErrors.push(`navigation: ${error.message.split('\n')[0]}`);
        }
        current.ms = Date.now() - t0;
        if (attempt === 0 && current.failedRequests.some((r) => / — 429$/.test(r))) {
          console.log(`… ${grade} ${lesson.id} ${label}: 429 (rate limit) — retried in a minute`);
          await page.waitForTimeout(61000);
          continue;
        }
        break;
      }
      current.failed = Boolean(current.pageErrors.length || current.consoleErrors.length || current.failedRequests.length || current.boundary || current.blank || current.redirectedTo);
      if (current.failed) {
        failedPages += 1;
        const shot = join(OUT, `FAIL-${grade}-${lesson.id}-${label.replace(/\s+/g, '')}.png`);
        await page.screenshot({ path: shot }).catch(() => {});
        current.screenshot = shot;
        console.log(`✗ ${grade} ${lesson.id} ${label}: ${[
          current.boundary && 'error boundary',
          current.blank && 'blank',
          current.redirectedTo && `redirected to ${current.redirectedTo}`,
          ...current.pageErrors,
          ...current.consoleErrors.map((x) => `console: ${x}`),
          ...current.failedRequests.map((x) => `request: ${x}`),
        ].filter(Boolean).join(' | ').slice(0, 600)}`);
      } else {
        if (SHOTS) await page.screenshot({ path: join(OUT, `${grade}-${lesson.id}-${label.replace(/\s+/g, '')}.png`) }).catch(() => {});
        console.log(`✓ ${grade} ${lesson.id} ${label} « ${current.title} »${current.locked ? ' (locked)' : ''} ${current.ms} ms`);
      }
      results.push(current);
      current = null;
    }
  }
  await context.close();
}
await browser.close();

writeFileSync(join(OUT, 'legacy-smoke.json'), JSON.stringify(results, null, 2));
const warned = results.filter((r) => r.reactWarnings.length).length;
console.log(
  `\n${results.length} page(s) of ${lessons.length} legacy lesson(s): ${failedPages} failed, ${results.filter((r) => r.locked).length} shown locked, ${warned} with React development warnings — ${join(OUT, 'legacy-smoke.json')}`,
);
process.exit(failedPages ? 1 : 0);
