// THE BEFORE / AFTER of « Ma boussole » (mockup docs/reports/mockups/boussole-jeu.html, tab 9 « Deux mois après »).
// The API is DOUBLED in the browser with the shapes of apps/api (CompassService::state › retakeOn,
// BrevetReadinessService::forStudent › progress, 2026-12-14).
//   Student, 1366×768: « Ta carte du brevet » opens on his last check; the strip « Le 12 décembre → Aujourd’hui » (pills),
//   the moved stops in their OLD colour while the line draws, then melted to today's; « Refaire ma boussole » closed →
//   « Prochaine boussole le 23 janvier »; a map with NO progress shows no strip.
//   Parent, 390×844: « Chapitres » opens on « Depuis le point de départ (12 décembre) » and the moved chapters in words;
//   nothing when `progress` is null.
//   E2E_BASE=http://localhost:5202 node apps/web/e2e/compass-progress.mjs <outDir>
import { createWalk, BASE } from './lib/walk.mjs';
import { UNITS } from '../../../packages/core/curriculum/fr/net/learningNet.js';

const w = createWalk('compass-progress');
const units3e = UNITS.filter((u) => u.grade === '3e').sort((a, b) => a.order - b.order);
const NOW = ['ready', 'ready', 'almost', 'ready', 'ready', 'almost', 'to_work', 'almost', 'not_measured', 'not_seen', 'not_seen', 'not_seen', 'coming'];
const THEN = ['almost', 'to_work', 'not_measured', 'to_work', 'not_measured', 'almost', 'ready', 'not_measured', 'not_measured', 'not_seen', 'not_seen', 'not_seen', 'coming'];
const stateAt = (arr, i) => arr[i] ?? 'not_seen';
const count = (arr, k) => units3e.filter((_, i) => stateAt(arr, i) === k).length;
const side = (arr, date) => ({ date, ready: count(arr, 'ready'), almost: count(arr, 'almost'), toWork: count(arr, 'to_work'), notMeasured: count(arr, 'not_measured') });
const PROGRESS = {
  first: side(THEN, '2026-12-12'),
  last: side(NOW, '2027-02-10'),
  units: units3e
    .map((u, i) => ({ code: u.code, title: u.title, from: stateAt(THEN, i), to: stateAt(NOW, i) }))
    .filter((u) => u.from !== u.to),
};
const MOVED = PROGRESS.units.filter((u) => ['ready', 'almost', 'to_work'].includes(u.to));
const readinessOf = (progress) => ({
  grade: '3e',
  exam: { date: '2027-06-28', daysLeft: 138 },
  classPosition: null,
  summary: { ready: count(NOW, 'ready'), almost: count(NOW, 'almost'), to_work: count(NOW, 'to_work'), not_seen: count(NOW, 'not_seen'), not_measured: count(NOW, 'not_measured'), coming: count(NOW, 'coming'), total: units3e.length },
  units: units3e.map((u, i) => ({ code: u.code, title: u.title, state: stateAt(NOW, i), points: { total: 4, mastered: 0, reinforce: 0, gap: 0, notMeasured: 4 }, weakPoints: [], measuredAt: null })),
  next: { unitCode: units3e[6].code, title: units3e[6].title, state: 'to_work', weakPoints: [] },
  measuredAt: '2027-02-09T18:00:00+01:00',
  progress,
});

/** The double, in the page: the student's compass + readiness, the parent's children + readiness. */
function double([readiness]) {
  const STATE = {
    enabled: true,
    grade: '3e',
    profile: { mode: null, lesson: null, setAt: null, units: null, unitsSetAt: '2026-12-12T10:00:00+01:00' },
    active: null,
    last: { uuid: 'c-1', kind: 'check', unit: null, finishedAt: '2027-01-15T10:30:00+01:00', targets: [], pointerLesson: null, answers: [], bands: {} },
    nextRetakeAt: '2027-02-26T10:30:00+01:00',
    retakeOn: '2027-02-26',
    availability: {},
  };
  const json = (body) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
  const inner = window.fetch;
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    const m = url.match(/\/api\/(?:v\d+\/)?([^?]*)/);
    if (!m) return inner(input, init);
    const path = m[1];
    if (path === 'compass') return json({ success: true, compass: STATE });
    if (path === 'student/parents/readiness') return json({ success: true, readiness });
    if (path === 'parent/children') return json({ success: true, children: [{ id: 5, firstName: 'Lina', grade: '3e' }] });
    if (path === 'parent/children/5/readiness') return json({ success: true, child: { id: 5 }, readiness });
    return inner(input, init);
  };
}

await w.run(async () => {
  // ── 1. the student's map, with progress ──
  {
    const { page, ctx } = await w.student({ uid: 9702, lessonId: 'none', url: `${BASE}/brand/mark-color.svg` });
    await ctx.addInitScript(double, [readinessOf(PROGRESS)]);
    await page.goto(`${BASE}/espace/boussole`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-cj-map] [data-cj-stop]', { timeout: 60000 });
    await page.waitForTimeout(1200);
    const early = await page.$$eval('[data-cj-moved] .cjp-was', (ns) => ns.map((n) => Number(getComputedStyle(n).opacity)));
    await page.screenshot({ path: `${w.out}/map-early.png` }).catch(() => {});
    w.check(early.length === MOVED.length, `map: every chapter that moved has its old colour on the line (${early.length}/${MOVED.length})`);
    // every animation of the moved stops runs to its end (a reload in between would restart them: measured, not timed)
    await page.evaluate(() => Promise.all(document.querySelector('[data-cj-progress-stops]').getAnimations({ subtree: true }).map((a) => a.finished)));
    await page.waitForTimeout(300);
    const late = await page.$$eval('[data-cj-moved] .cjp-was', (ns) => ns.map((n) => Number(getComputedStyle(n).opacity)));
    w.check(late.every((o) => o < 0.05), `map: then each old colour melts to today's (${late.map((o) => o.toFixed(2)).join(' ')})`);
    const strip = (await page.locator('[data-cj-progress]').innerText()).replace(/\s+/g, ' ');
    w.check(/12 décembre/i.test(strip) && strip.includes(`${PROGRESS.first.ready} prêt`) && strip.includes(`${PROGRESS.last.ready} prêts`), `map: the strip « ${strip} »`);
    w.check(/À reprendre/.test(strip), 'map: the chapter that went down is « À reprendre », amber');
    w.check(!/score|classement|rang|%/i.test(strip), 'map: never a score, never a ranking');
    w.check((await page.locator('[data-cj-retake]').count()) === 0, 'map: « Refaire ma boussole » is closed…');
    w.check((await page.locator('[data-cj-retake-on="2027-02-26"]').innerText()).includes('26 février'), '… and says the day it opens');
    // the strip covers no stop name, no legend, no title
    const overlap = await page.evaluate(() => {
      const s = document.querySelector('[data-cj-progress]').getBoundingClientRect();
      const hit = (r) => r.width && !(r.right <= s.left || r.left >= s.right || r.bottom <= s.top || r.top >= s.bottom);
      return [...document.querySelectorAll('[data-cj-map] .cj-nm, .cj-legend span, .cj-head h2, [data-cj-here]')].filter((n) => hit(n.getBoundingClientRect())).map((n) => n.textContent.slice(0, 30));
    });
    w.check(overlap.length === 0, `map: the strip covers nothing${overlap.length ? ' — ' + overlap.join(' | ') : ''}`);
    await w.shot(page, 'map-progress');
    await ctx.close();
  }

  // ── 2. no progress yet: no strip, no melted stop ──
  {
    const { page, ctx } = await w.student({ uid: 9703, lessonId: 'none', url: `${BASE}/brand/mark-color.svg` });
    await ctx.addInitScript(double, [readinessOf(null)]);
    await page.goto(`${BASE}/espace/boussole`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-cj-map] [data-cj-stop]', { timeout: 60000 });
    await page.waitForTimeout(800);
    w.check((await page.locator('[data-cj-progress], [data-cj-progress-stops]').count()) === 0, 'map without progress: no strip, nothing melts');
    await w.shot(page, 'map-no-progress');
    await ctx.close();
  }

  // ── 3. the parent, on the phone ──
  for (const progress of [PROGRESS, null]) {
    const { page, ctx } = await w.student({ uid: 77, lessonId: 'none', role: 'parent', url: `${BASE}/brand/mark-color.svg` });
    await page.setViewportSize({ width: 390, height: 844 });
    await ctx.addInitScript(double, [readinessOf(progress)]);
    await page.goto(`${BASE}/parent/chapitres`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-parent-chapters]', { timeout: 60000 });
    await page.waitForTimeout(600);
    const name = progress ? 'parent-chapters-progress' : 'parent-chapters-none';
    if (progress) {
      const text = (await page.locator('[data-parent-progress]').innerText()).replace(/\s+/g, ' ');
      w.check(/Depuis le point de départ \(12 décembre\)/i.test(text), `parent: « ${text.slice(0, 120)}… »`);
      w.check((await page.locator('[data-parent-progress] [data-moved]').count()) === Math.min(5, MOVED.length), 'parent: the moved chapters, five lines at most, in words');
      w.check((await page.locator('[data-parent-progress] [data-way="down"]').count()) >= 1 && /fait partie de son plan/.test(text), 'parent: the one that went down says it is in his plan');
      const box = await page.locator('[data-parent-progress]').boundingBox();
      w.check(box.y < 844 && box.x >= 0 && box.x + box.width <= 390, 'parent: the block is on the first screen, inside its width');
    } else {
      w.check((await page.locator('[data-parent-progress]').count()) === 0, 'parent without progress: nothing');
    }
    const wide = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    w.check(wide, `${name}: nothing goes past the phone's width`);
    await page.screenshot({ path: `${w.out}/${name}.png` });
    await page.screenshot({ path: `${w.out}/${name}-full.png`, fullPage: true });
    await ctx.close();
  }
});
