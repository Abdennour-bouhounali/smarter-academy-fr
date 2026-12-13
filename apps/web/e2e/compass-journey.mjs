// THE WALK OF « Ma boussole » as a journey (`/espace/boussole`, features/compass/journey/; the owner's validated mockup
// docs/reports/mockups/boussole-jeu.html). Played on a running vite of this tree at 1366×768, the compass API DOUBLED
// IN THE BROWSER with the shapes of apps/api (CompassController / CompassService, 2026-12-13): its state lives in
// localStorage so a reload resumes from it. The flag `compass` is OFF in config/features.js: the walk serves that
// module with `compass: true` (page.route) — the file is never changed.
//
// It plays: the arrival → « Ta classe » (three stops tapped) → a typed stop right (Enter) → a typed stop wrong (« Valider »)
// → a parcel caught by a click → a parcel caught by the jump key → riding under every parcel (« Pas sûr ») → « Pas sûr »
// at a shelter → a long choice asked as big keys → the end of the round → « Continuer » → a reload in the middle of the
// round (the question already served is asked again, the petals are kept) → the end of round 2 → « Voir ma carte » (the
// server's states, ONE « Commence ici ») → « Mon plan » → « Le point » (?point=) → its terminus → /espace/plan?fait=1 →
// a point on a chapter with no question → /espace/plan?fait=0. No console error; a screenshot per moment.
//   E2E_BASE=http://localhost:5197 node apps/web/e2e/compass-journey.mjs <outDir>
import { createWalk, BASE } from './lib/walk.mjs';
import { ITEMS, UNITS } from '../../../packages/core/curriculum/fr/net/learningNet.js';

const w = createWalk('compass-journey');
const GRADE = '3e';
const units3e = UNITS.filter((u) => u.grade === GRADE).sort((a, b) => a.order - b.order);
const items3e = ITEMS.filter((i) => i.grade === GRADE).map((i) => i.id);
const TAPPED = [units3e[0].code, units3e[1].code, units3e[3].code];
const POINT_UNIT = units3e[0].code;
const STATES = ['almost', 'to_work', 'not_measured', 'to_work', 'ready', 'not_seen', 'not_seen', 'not_measured', 'not_seen', 'not_seen', 'not_seen', 'not_seen', 'coming'];
const READINESS = {
  grade: GRADE,
  exam: 'brevet',
  summary: null,
  units: units3e.map((u, i) => ({ code: u.code, title: u.title, state: STATES[i] ?? 'not_seen', points: [], weakPoints: [], measuredAt: null })),
  next: { unitCode: units3e[1].code, title: units3e[1].title, state: 'to_work', weakPoints: [] },
  measuredAt: '2026-12-13T10:00:00+01:00',
};

/** THE DOUBLE of the compass API, in the page (its state in localStorage `cj-double`). */
function compassDouble([items, readiness]) {
  const KEY = 'cj-double';
  const load = () => JSON.parse(localStorage.getItem(KEY) || 'null') ?? { profile: null, active: null, last: null, served: 0, n: 0 };
  const save = (s) => localStorage.setItem(KEY, JSON.stringify(s));
  const availability = Object.fromEntries(items.map((id) => [id, [1, 2]]));
  const PLAN = ['typed', 'typed', 'parcels', 'parcels', 'parcels', 'typed', 'buttons', 'typed'];
  const TYPED = {
    statement: { content: 'Prendre une fraction d’une quantité, c’est multiplier cette quantité par la fraction.', formulas: null, table: null, figure: null },
    question: { id: 'q1', statement: 'Calcule les $\\dfrac{3}{4}$ de 28 €.', answerType: 'rational', answerFormat: 'Un nombre entier, sans unité' },
  };
  const PARCELS = {
    statement: { content: '', formulas: null, table: null, figure: null },
    question: { id: 'q2', statement: 'Quel est le PGCD de 12 et 18 ?', answerType: 'choice', choices: [{ id: 'a', content: '$6$' }, { id: 'b', content: '$3$' }, { id: 'c', content: '$2$' }] },
  };
  const BUTTONS = {
    statement: { content: '', formulas: null, table: null, figure: null },
    question: {
      id: 'q3',
      statement: 'Quand dit-on qu’une fraction est irréductible ?',
      answerType: 'choice',
      choices: [
        { id: 'r', content: 'Son numérateur et son dénominateur n’ont que 1 comme diviseur commun.' },
        { id: 's', content: 'Son numérateur est plus petit que son dénominateur.' },
        { id: 't', content: 'Son dénominateur est un nombre premier.' },
      ],
    },
  };
  const RIGHT = { q1: (a) => JSON.stringify(a ?? '').includes('21'), q2: (a) => a?.choiceId === 'a', q3: (a) => a?.choiceId === 'r' };
  const view = (s) => ({
    enabled: true,
    grade: '3e',
    profile: s.profile,
    active: s.active,
    last: s.last,
    nextRetakeAt: null,
    availability,
  });
  const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  const err = (status, code, extra = {}) => json(status, { success: false, code, message: code, ...extra });
  window.__cjCalls = [];
  const inner = window.fetch;
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    const m = url.match(/\/api\/(?:v\d+\/)?(compass.*|student\/parents\/readiness)$/);
    if (!m) return inner(input, init);
    const method = (init?.method || 'GET').toUpperCase();
    let body = null;
    try {
      body = init?.body ? JSON.parse(init.body) : null;
    } catch {
      body = null;
    }
    const path = m[1].split('?')[0];
    window.__cjCalls.push({ method, path, body });
    const s = load();
    if (path === 'student/parents/readiness') return json(200, { success: true, readiness });
    if (path === 'compass' && method === 'GET') return json(200, { success: true, compass: view(s) });
    if (path === 'compass/class') {
      s.profile = { mode: null, lesson: null, setAt: null, units: body.units, unitsSetAt: '2026-12-13T10:00:00+01:00' };
      save(s);
      return json(200, { success: true, compass: view(s) });
    }
    if (path === 'compass/sessions') {
      const kind = body.kind ?? 'check';
      if (kind === 'point') {
        if (s.active && s.active.kind !== 'point') return err(409, 'compass_check_in_progress', { active: s.active.uuid });
        if (s.active && s.active.unit !== body.unit) return err(409, 'compass_point_in_progress', { active: s.active.uuid });
        if (!s.active) {
          if (!body.targets?.length) return err(422, 'compass_empty_scope');
          s.active = { uuid: `p-${(s.n += 1)}`, kind, unit: body.unit, targets: body.targets, answers: [], pending: null };
        }
      } else {
        if (s.active?.kind === 'point') return err(409, 'compass_point_in_progress', { active: s.active.uuid });
        if (!s.active) s.active = { uuid: `c-${(s.n += 1)}`, kind, unit: null, targets: body.targets, answers: [], pending: null };
      }
      save(s);
      return json(200, { success: true, compass: view(s) });
    }
    const q = path.match(/^compass\/sessions\/([^/]+)\/(questions|answers|finish)$/);
    if (q && s.active?.uuid === q[1]) {
      const a = s.active;
      if (q[2] === 'questions') {
        if (!a.pending) {
          if (a.kind === 'point' && a.answers.length >= 4) return err(422, 'compass_limit_reached');
          const kindQ = a.kind === 'point' ? 'typed' : PLAN[s.served % PLAN.length];
          s.served += 1;
          const content = kindQ === 'typed' ? TYPED : kindQ === 'parcels' ? PARCELS : BUTTONS;
          a.pending = { id: 1000 + s.served, itemId: body.itemId, level: body.level, content };
        }
        save(s);
        return json(200, { success: true, question: a.pending });
      }
      if (q[2] === 'answers') {
        if (!a.pending || a.pending.id !== body.answerId) return err(422, 'compass_no_pending');
        const unsure = Boolean(body.unsure) || body.answer === null;
        const correct = !unsure && RIGHT[a.pending.content.question.id](body.answer);
        a.answers.push({ itemId: a.pending.itemId, level: a.pending.level, correct, unsure });
        a.pending = null;
        save(s);
        return json(200, { success: true, result: { correct, unsure } });
      }
      if (a.kind === 'check') s.last = { ...a, finishedAt: '2026-12-13T10:30:00+01:00', bands: {} };
      s.active = null;
      save(s);
      return json(200, { success: true, result: { bands: {}, finishedAt: '2026-12-13T10:30:00+01:00' } });
    }
    return err(409, 'compass_not_active');
  };
}

await w.run(async () => {
  const { page, ctx } = await w.student({ uid: 9700, lessonId: 'none', url: `${BASE}/brand/mark-color.svg` });
  await ctx.addInitScript(compassDouble, [items3e, READINESS]);
  // the flag `compass` is OFF in the source: this walk serves the module with it ON
  await ctx.route(/\/src\/config\/features\.js(\?.*)?$/, async (route) => {
    const res = await route.fetch();
    const text = (await res.text()).replace('compass: false', 'compass: true');
    await route.fulfill({ response: res, body: text });
  });
  // « Mon plan » (/espace/plan) is another page with its own walk (study-plan.mjs): here it is an empty stub, so this walk
  // checks only that the journey goes there
  await ctx.route(/\/src\/pages\/student\/PlanPage\.jsx(\?.*)?$/, (route) =>
    route.fulfill({ contentType: 'text/javascript', body: 'export default function PlanPage() { return null; }\n' }),
  );
  const urls = [];
  page.on('framenavigated', (f) => f === page.mainFrame() && urls.push(f.url()));
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const calls = () => page.evaluate(() => window.__cjCalls);
  const ff = (sec) => page.evaluate((s) => window.__cj.ff(s), sec);

  /** Rides on (game time) until a stop is on screen: a shelter's screen, or the parcels ready. → 'typed' | 'buttons' | 'parcels' | a screen's name */
  const arrive = async () => {
    for (let i = 0; i < 80; i += 1) {
      const at = await page.evaluate(() => {
        const name = document.querySelector('[data-cj-screen-name]')?.dataset.cjScreenName;
        if (name !== 'ride') return name;
        const scr = document.querySelector('[data-cj-screen]');
        if (scr && !document.querySelector('[data-cj-verdict]')) return scr.dataset.cjScreen;
        if (document.querySelector('[data-cj-zone-card]') && document.querySelector('.cj-parcel.is-ready') && !document.querySelector('[data-cj-verdict]')) return 'parcels';
        return null;
      });
      if (at) return at;
      await ff(0.5);
      await page.waitForTimeout(40);
    }
    throw new Error('no stop reached');
  };
  const verdictIs = async (kind, where) => {
    await until(() => document.querySelector('[data-cj-verdict]'), null, 10000);
    const v = await page.getAttribute('[data-cj-verdict]', 'data-cj-verdict');
    w.check(v === kind, `${where}: the server's verdict is shown — « ${kind} » (got ${v})`);
  };
  const afterVerdict = () => until(() => !document.querySelector('[data-cj-verdict]'), null, 10000);
  const typeAnswer = async (value) => {
    const box = page.locator('[data-cj-screen] input[data-template-box]').first();
    await box.click();
    await box.fill('');
    await page.keyboard.type(value);
  };
  /** Rides through the parcels without jumping: « Pas sûr ». */
  const rideUnder = async () => {
    for (let i = 0; i < 40 && !(await page.$('[data-cj-verdict]')); i += 1) await ff(0.5);
  };
  /** A quick answer to whatever stop is reached (the stops after the ones the walk looks at). */
  const answerAny = async (at) => {
    if (at === 'typed') {
      await typeAnswer('21');
      await page.keyboard.press('Enter');
    } else if (at === 'buttons') await page.click('[data-cj-choice="0"]');
    else await rideUnder();
    await until(() => document.querySelector('[data-cj-verdict]'), null, 10000);
    await afterVerdict();
  };
  const petals = async () => Number(await page.getAttribute('[data-cj-rose]', 'data-cj-rose'));

  // ── 1. the arrival ──
  await page.goto(`${BASE}/espace/boussole`, { waitUntil: 'domcontentloaded' });
  await until(() => document.querySelector('[data-cj-intro]'), null, 60000);
  await page.waitForTimeout(2300);
  await w.shot(page, 'arrival');
  w.check(await page.isVisible('[data-cj-go]'), 'arrival: one button « C’est parti »');
  await page.click('[data-cj-go]', { force: true });

  // ── 2. « Ta classe » ──
  await until(() => document.querySelector('[data-cj-class]'));
  const nStops = await page.locator('[data-cj-class] [data-cj-stop]').count();
  w.check(nStops === units3e.length, `class: the tram line has a stop per chapter of 3e (${nStops}/${units3e.length})`);
  w.check(await page.isDisabled('[data-cj-class-go]'), 'class: « C’est tout » waits for a stop tapped');
  await w.shot(page, 'class-empty');
  for (const code of TAPPED) await page.click(`[data-cj-class] [data-cj-stop="${code}"]`);
  w.check((await page.getAttribute('[data-cj-count]', 'data-cj-count')) === '3', 'class: three stops tapped, counted');
  await w.shot(page, 'class-tapped');
  await page.click('[data-cj-class-go]', { force: true });
  await until(() => document.querySelector('[data-cj-screen-name="ride"]'));
  const put = (await calls()).find((c) => c.path === 'compass/class');
  w.check(JSON.stringify(put?.body?.units) === JSON.stringify(TAPPED), `class: PUT /compass/class carries the tapped units in class order (${JSON.stringify(put?.body?.units)})`);
  const start = (await calls()).find((c) => c.path === 'compass/sessions');
  w.check(start?.body?.kind === 'check' && start.body.targets.length > 0 && start.body.targets.length <= 24 && start.body.pointerSource === 'student' && /^\d{4}\/\d{4}$/.test(start.body.schoolYear), `class: a check starts with ${start?.body?.targets?.length} targets (≤ 24), pointerSource student, a school year`);
  await page.waitForTimeout(500);
  await w.shot(page, 'round1-banner');
  await page.waitForTimeout(1300);
  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(220);
  await w.shot(page, 'ride-jump');

  // ── 3. a typed stop, right (Enter) ──
  let at = await arrive();
  w.expect(at === 'typed', `stop 1 is a typed question at a shelter (${at})`);
  await page.waitForTimeout(500);
  await w.shot(page, 'stop1-typed');
  await typeAnswer('21');
  await page.keyboard.press('Enter');
  await verdictIs('right', 'stop 1');
  await w.shot(page, 'stop1-right');
  w.check(Number(await page.getAttribute('[data-cj-stars]', 'data-cj-stars')) >= 3, 'stop 1: +3 stars');
  await afterVerdict();

  // ── 4. a typed stop, wrong (« Valider ») ──
  at = await arrive();
  w.expect(at === 'typed', `stop 2 is typed (${at})`);
  await typeAnswer('20');
  await page.click('[data-cj-check]');
  await verdictIs('wrong', 'stop 2');
  const scr = await page.locator('[data-cj-screen]').innerText();
  w.check(!/21/.test(scr), `stop 2: the right answer is never shown (« ${scr.replace(/\s+/g, ' ').trim()} »)`);
  await w.shot(page, 'stop2-wrong');
  await afterVerdict();

  // ── 5. a parcel caught by a click ──
  at = await arrive();
  w.expect(at === 'parcels', `stop 3 is the parcels (${at})`);
  await page.waitForTimeout(400);
  await w.shot(page, 'stop3-parcels');
  const order3 = await page.$$eval('.cj-parcel', (ns) => ns.map((n) => n.dataset.cjChoiceId));
  const k6 = order3.indexOf('a'); // « 6 », the right one
  // he waits until that parcel is on screen, then clicks it (Zéro jumps by himself under it)
  await page.evaluate((k) => {
    for (let i = 0; i < 1200 && !(window.__cj.parcelDx(k) < 600); i += 1) window.__cj.ride.step(1 / 60);
  }, k6);
  const box6 = await page.locator(`.cj-parcel[data-cj-parcel="${k6}"] .cj-parcel__box`).boundingBox();
  await page.mouse.click(box6.x + box6.width / 2, box6.y + box6.height / 2);
  for (let i = 0; i < 30 && !(await page.$('[data-cj-verdict]')); i += 1) await ff(0.25);
  await verdictIs('right', 'stop 3 (click)');
  await page.waitForTimeout(250);
  await w.shot(page, 'stop3-caught');
  await afterVerdict();

  // ── 6. a parcel caught by the jump key ──
  at = await arrive();
  w.expect(at === 'parcels', `stop 4 is the parcels (${at})`);
  const order4 = await page.$$eval('.cj-parcel', (ns) => ns.map((n) => n.dataset.cjChoiceId));
  w.check(order4.join() !== order3.join(), `stop 4: the parcels are dealt in a new order (${order3.join(' ')} → ${order4.join(' ')})`);
  const k3 = order4.indexOf('b'); // « 3 », a wrong one
  await page.evaluate((k) => {
    for (let i = 0; i < 1200 && !(window.__cj.parcelDx(k) < 95); i += 1) window.__cj.ride.step(1 / 60);
  }, k3);
  await page.keyboard.press('ArrowUp');
  for (let i = 0; i < 30 && !(await page.$('[data-cj-verdict]')); i += 1) await ff(0.1);
  await verdictIs('wrong', 'stop 4 (jump key)');
  const shown = await page.$$eval('.cj-parcel.is-right', (ns) => ns.length);
  w.check(shown === 0, 'stop 4: a wrong catch never shows which parcel was right');
  await page.waitForTimeout(250);
  await w.shot(page, 'stop4-wrong');
  await afterVerdict();

  // ── 7. under every parcel: « Pas sûr » ──
  at = await arrive();
  w.expect(at === 'parcels', `stop 5 is the parcels (${at})`);
  const starsBefore = Number(await page.getAttribute('[data-cj-stars]', 'data-cj-stars'));
  await rideUnder();
  await verdictIs('unsure', 'stop 5 (rode under all)');
  await w.shot(page, 'stop5-unsure');
  await afterVerdict();
  w.check(Number(await page.getAttribute('[data-cj-stars]', 'data-cj-stars')) >= starsBefore + 1, 'stop 5: « Pas sûr » gives a star');

  // ── 8. « Pas sûr » at a shelter ──
  at = await arrive();
  w.expect(at === 'typed', `stop 6 is typed (${at})`);
  await page.click('[data-cj-unsure]');
  await verdictIs('unsure', 'stop 6 (« Pas sûr »)');
  await afterVerdict();

  // ── 9. a long choice: big keys at a shelter ──
  at = await arrive();
  w.expect(at === 'buttons', `stop 7: a choice too long for a parcel is asked as big keys (${at})`);
  await page.waitForTimeout(400);
  await w.shot(page, 'stop7-buttons');
  await page.locator('[data-cj-choice]', { hasText: 'n’ont que 1' }).click();
  await verdictIs('right', 'stop 7');
  await afterVerdict();

  // ── 10. stop 8, then the round's end ──
  at = await arrive();
  await answerAny(at);
  at = await arrive();
  w.expect(at === 'round', `after 8 stops: « Fin de manche » (${at})`);
  await page.waitForTimeout(600);
  w.check((await petals()) === 8, `round end: the rose has 8 petals (${await petals()})`);
  await w.shot(page, 'round1-end');

  // ── 11. « Continuer », two stops, then a reload mid-round ──
  await page.click('[data-cj-continue]', { force: true });
  for (let i = 0; i < 2; i += 1) {
    at = await arrive();
    await answerAny(at);
  }
  await until(() => window.__cjCalls.filter((c) => c.path.endsWith('/questions')).length >= 11);
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('cj-double')));
  w.expect(before.active?.pending && before.active.answers.length === 10, `mid-round: 10 answers, a question served (${before.active?.answers?.length})`);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await until(() => document.querySelector('[data-cj-screen-name="ride"]'), null, 60000);
  await page.waitForTimeout(500);
  w.check((await petals()) === 2, `resume: the rose keeps the round's 2 petals (${await petals()})`);
  await w.shot(page, 'resume-banner');
  at = await arrive();
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('cj-double')));
  w.check(after.served === before.served && after.active.pending.id === before.active.pending.id, 'resume: the question already served is asked again (no new one)');
  await w.shot(page, 'resume-stop');
  await answerAny(at);

  // ── 12. the rest of round 2, then the map ──
  for (let i = 0; i < 12; i += 1) {
    at = await arrive();
    if (at === 'round' || at === 'map' || at === 'end') break;
    await answerAny(at);
  }
  if (at === 'round') {
    await w.shot(page, 'round2-end');
    await page.click('[data-cj-to-map]', { force: true });
  }
  await until(() => document.querySelector('[data-cj-map] [data-cj-stop]'), null, 30000);
  await page.waitForTimeout(3700);
  const finishes = (await calls()).filter((c) => c.path.endsWith('/finish')).length;
  w.check(finishes === 1, `map: the check was finished once (${finishes})`);
  const here = await page.$$eval('[data-cj-here]', (ns) => ns.map((n) => n.closest('svg') && n.classList.contains('is-on')));
  w.check(here.length === 1 && here[0], 'map: ONE « Commence ici », dropped');
  const states = await page.$$eval('[data-cj-map] [data-cj-stop]', (ns) => ns.map((n) => n.dataset.cjState));
  w.check(JSON.stringify(states) === JSON.stringify(READINESS.units.map((u) => u.state)), 'map: every stop takes the server\'s state');
  w.check(await page.isVisible('[data-cj-retake]'), 'map: « Refaire ma boussole » (nextRetakeAt is null)');
  await w.shot(page, 'map');
  await page.click('[data-cj-plan]', { force: true });
  await page.waitForTimeout(800);
  w.check(urls.some((u) => /\/espace\/plan$/.test(u)), `map: « Mon plan » goes to /espace/plan (${urls.at(-1)})`);

  // ── 13. « Le point » ──
  await page.goto(`${BASE}/espace/boussole?point=${POINT_UNIT}`, { waitUntil: 'domcontentloaded' });
  await until(() => document.querySelector('[data-cj-banner]'), null, 60000);
  await page.waitForTimeout(400);
  await w.shot(page, 'point-banner');
  const pstart = (await calls()).find((c) => c.path === 'compass/sessions' && c.body?.kind === 'point');
  w.check(pstart?.body?.unit === POINT_UNIT && pstart.body.targets.length > 0, `point: starts kind point on ${pstart?.body?.unit} with its ${pstart?.body?.targets?.length} items`);
  urls.length = 0;
  for (let i = 0; i < 6; i += 1) {
    at = await arrive().catch(() => 'left');
    if (at !== 'typed' && at !== 'buttons' && at !== 'parcels') break;
    if (i === 0) await w.shot(page, 'point-stop');
    await answerAny(at);
  }
  if (await page.$('[data-cj-terminus]')) await w.shot(page, 'point-terminus');
  await page.waitForURL(/\/espace\/plan/, { timeout: 20000 }).catch(() => {});
  w.check(urls.some((u) => /\/espace\/plan\?fait=1$/.test(u)), `point: after its questions, back to /espace/plan?fait=1 (${urls.join(' → ')})`);

  // ── 14. a point with no question ──
  urls.length = 0;
  await page.goto(`${BASE}/espace/boussole?point=chapitre-inconnu`, { waitUntil: 'domcontentloaded' });
  await page.waitForURL(/fait=0/, { timeout: 30000 }).catch(() => {});
  w.check(urls.some((u) => /\/espace\/plan\?fait=0$/.test(u)), `point with no question: straight back to /espace/plan?fait=0 (${urls.join(' → ')})`);
});
