// THE WALK OF « Ma boussole » as a journey (`/espace/boussole`, features/compass/journey/; the owner's validated mockup
// docs/reports/mockups/boussole-jeu.html). Played on a running vite of this tree at 1366×768, the compass API DOUBLED
// IN THE BROWSER with the shapes of apps/api (CompassController / CompassService, 2026-12-13): its state lives in
// localStorage so a reload resumes from it; an answer carries `feedback: { text, rule }` like CompassService::feedbackOf.
//
// EVERY question is asked at a stop, Zéro standing (owner, 2026-12-13), and after EVERY answer the shelter's screen is a
// feedback card that stays — nothing moves — until « On repart ▶ ». It plays: the arrival → « Ta classe » (three stops
// tapped) → a typed stop right (Enter; « Ta méthode ») → a typed stop wrong (« Valider »; his answer, the remark, « La
// règle », a long LaTeX feedback that must fit) → a parcel at the shelter by a click → a parcel by ← → and Entrée (wrong:
// no parcel is ever marked right) → « Pas sûr » on the parcels → a parcel by its number key → a long choice as big keys →
// the end of the round → « Continuer » → a reload in the middle of the round (the question already served is asked again,
// the petals are kept) → the end of round 2 → « Voir ma carte » (the server's states, ONE « Commence ici ») → « Mon plan »
// → « Le point » (?point=) → /espace/plan?fait=1 → a point on a chapter with no question → /espace/plan?fait=0. Between
// stops each stretch design (turbo, ramp, balloons, cones, bunting, parade) is met at least once. No console error; a
// screenshot per moment.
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
  const PLAN = ['typed', 'typed', 'parcels', 'parcels', 'parcels', 'parcels', 'buttons', 'typed'];
  // the bank's remarks, as CompassService::feedbackOf sends them: right → the worked correction; else the remark on a
  // wrong answer and a direction hint — never the expected answer
  const FEEDBACK = {
    q1: {
      correct: 'Les $\\dfrac{3}{4}$ de $28$, c’est $28 \\times \\dfrac{3}{4} = \\dfrac{84}{4} = 21$ : $21$ €.',
      incorrect:
        'Tu as sans doute calculé autre chose que $28 \\times \\dfrac{3}{4}$. Prendre une fraction d’une quantité, ce n’est ni lui ajouter la fraction, ni la diviser par le numérateur seul. On peut couper la quantité en parts égales selon le dénominateur, puis en prendre autant que le numérateur : $\\dfrac{28}{4}$ donne une part, et l’on en garde $3$. Vérifie aussi que ton résultat est plus petit que $28$, puisque $\\dfrac{3}{4} < 1$. Enfin, relis la question : on attend un montant en euros, sans écrire l’unité dans la case.',
      hint: 'Pour prendre $\\dfrac{a}{b}$ d’une quantité $Q$, on calcule $Q \\times \\dfrac{a}{b}$, ou $(Q \\div b) \\times a$.',
    },
    q2: {
      correct: '$12 = 6 \\times 2$ et $18 = 6 \\times 3$, et $2$ et $3$ n’ont plus de diviseur commun autre que $1$.',
      incorrect: 'Ce nombre divise bien $12$ et $18$, mais il en existe un plus grand qui les divise tous les deux.',
      hint: 'Le PGCD est le PLUS GRAND des diviseurs communs : liste les diviseurs de chacun.',
    },
    q3: {
      correct: 'Une fraction est irréductible quand on ne peut plus la simplifier.',
      incorrect: 'Ce critère ne suffit pas : pense à ce qui permet de simplifier une fraction.',
      hint: 'On simplifie en divisant le numérateur et le dénominateur par un même diviseur commun.',
    },
  };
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
        const qid = a.pending.content.question.id;
        const correct = !unsure && RIGHT[qid](body.answer);
        const fbk = FEEDBACK[qid];
        const feedback = correct ? { text: fbk.correct, rule: null } : { text: fbk.incorrect, rule: fbk.hint };
        a.answers.push({ itemId: a.pending.itemId, level: a.pending.level, correct, unsure });
        a.pending = null;
        save(s);
        return json(200, { success: true, result: { correct, unsure, feedback } });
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

  const stoppedAt = []; // the bike's mode at each question shown: always 'stopped'
  const DESIGNS_SEEN = new Set(); // the stretch designs laid before the stops
  /** Rides on (game time) until a stop's screen is up (→ 'typed' | 'buttons' | 'parcels'), or another screen's name. */
  const arrive = async () => {
    for (let i = 0; i < 90; i += 1) {
      const at = await page.evaluate(() => {
        const name = document.querySelector('[data-cj-screen-name]')?.dataset.cjScreenName;
        if (name !== 'ride') return name;
        return document.querySelector('[data-cj-screen]')?.dataset.cjScreen ?? null;
      });
      if (at) {
        if (['typed', 'buttons', 'parcels'].includes(at)) {
          const [mode, designs] = await page.evaluate(() => [window.__cj.mode(), window.__cj.designs()]);
          stoppedAt.push(mode);
          designs.forEach((d) => DESIGNS_SEEN.add(d));
        }
        return at;
      }
      await ff(0.5);
      await page.waitForTimeout(40);
    }
    throw new Error('no stop reached');
  };
  /** After an answer: the feedback card, its verdict, a text, it fits; Zéro stays stopped and nothing moves for 1.5 s. */
  const feedbackIs = async (kind, where, { look = true } = {}) => {
    await until(() => document.querySelector('[data-cj-feedback]'), null, 10000);
    const v = await page.getAttribute('[data-cj-feedback]', 'data-cj-feedback');
    w.check(v === kind, `${where}: the server's verdict « ${kind} » (got ${v})`);
    if (!look) return '';
    await page.waitForTimeout(200);
    const s0 = await page.evaluate(() => [window.__cj.scroll(), window.__cj.mode()]);
    await page.waitForTimeout(1500);
    const s1 = await page.evaluate(() => [window.__cj.scroll(), window.__cj.mode(), Boolean(document.querySelector('[data-cj-feedback]'))]);
    w.check(s0[1] === 'stopped' && s1[1] === 'stopped' && Math.abs(s1[0] - s0[0]) < 1 && s1[2], `${where}: the card stays and nothing moves until « On repart » (scroll ${s0[0].toFixed(0)} → ${s1[0].toFixed(0)}, ${s1[1]})`);
    const fit = await page.evaluate(() => {
      const b = document.querySelector('.cj-fb__body');
      const card = document.querySelector('[data-cj-feedback]');
      const go = document.querySelector('[data-cj-go]').getBoundingClientRect();
      const c = card.getBoundingClientRect();
      return { over: b.scrollHeight - b.clientHeight, step: card.dataset.cjFitStep, goIn: go.bottom <= c.bottom + 1 && go.right <= c.right + 1 };
    });
    w.check(fit.over <= 1 && fit.goIn, `${where}: the card fits its screen (overflow ${fit.over}px, fit step ${fit.step})`);
    const text = (await page.locator('[data-cj-feedback]').innerText()).replace(/\s+/g, ' ').trim();
    w.check(text.length > 25, `${where}: a feedback text is shown (« ${text.slice(0, 90)}… »)`);
    return text;
  };
  /** « On repart ▶ »: by the key or the button; the card leaves and he rides. */
  const goOn = async (byKey = false) => {
    if (byKey) {
      await page.waitForTimeout(300);
      await page.keyboard.press('Enter');
    } else await page.click('[data-cj-go]');
    await until(() => !document.querySelector('[data-cj-feedback]'), null, 10000);
  };
  const typeAnswer = async (value) => {
    const box = page.locator('[data-cj-screen] input[data-template-box]').first();
    await box.click();
    await box.fill('');
    await page.keyboard.type(value);
  };
  const order = () => page.$$eval('[data-cj-sparcel]', (ns) => ns.map((n) => n.dataset.cjChoiceId));
  /** A quick answer to whatever stop is reached (the stops after the ones the walk looks at). */
  const answerAny = async (at) => {
    if (at === 'typed') {
      await typeAnswer('21');
      await page.keyboard.press('Enter');
    } else if (at === 'buttons') await page.click('[data-cj-choice="0"]');
    else await page.click('[data-cj-sparcel="0"]');
    await until(() => document.querySelector('[data-cj-feedback]'), null, 10000);
    await goOn();
  };
  /** A moment of the stretch after a stop (game time), for its screenshot. */
  const stretchShot = async (i, sec) => {
    await ff(sec);
    await page.waitForTimeout(120);
    const d = await page.evaluate(() => window.__cj.designs().at(-1));
    await w.shot(page, `stretch${i}-${d}`);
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

  // ── 3. a typed stop, right (Enter), « Ta méthode » ──
  let at = await arrive();
  w.expect(at === 'typed', `stop 1 is a typed question at a shelter (${at})`);
  await page.waitForTimeout(500);
  await w.shot(page, 'stop1-typed');
  await typeAnswer('21');
  await page.keyboard.press('Enter');
  await feedbackIs('right', 'stop 1');
  w.check(await page.isVisible('[data-cj-feedback] [data-cj-fb-text]'), 'stop 1: the worked correction is shown');
  await w.shot(page, 'stop1-right');
  w.check(Number(await page.getAttribute('[data-cj-stars]', 'data-cj-stars')) >= 3, 'stop 1: +3 stars');
  await goOn(true);
  await stretchShot(1, 2.2);

  // ── 4. a typed stop, wrong (« Valider »): his answer, the remark, the rule — and a long LaTeX text that must fit ──
  at = await arrive();
  w.expect(at === 'typed', `stop 2 is typed (${at})`);
  await typeAnswer('20');
  await page.click('[data-cj-check]');
  const fb2 = await feedbackIs('wrong', 'stop 2');
  w.check(!/21/.test(fb2), 'stop 2: the right answer is never shown');
  w.check(await page.isVisible('[data-cj-yours]'), 'stop 2: his answer as he gave it');
  w.check(await page.isVisible('[data-cj-fb-rule]'), 'stop 2: « La règle »');
  const raw2 = await page.$$eval('[data-cj-feedback] .katex', (ns) => ns.length);
  w.check(raw2 >= 3, `stop 2: the feedback's symbols are KaTeX (${raw2})`);
  await w.shot(page, 'stop2-wrong');
  await goOn();
  await stretchShot(2, 2.6);

  // ── 5. the parcels at the shelter: a click ──
  at = await arrive();
  w.expect(at === 'parcels', `stop 3 is the parcels at the shelter (${at})`);
  await page.waitForTimeout(700);
  await w.shot(page, 'stop3-parcels');
  const order3 = await order();
  await page.click(`[data-cj-sparcel="${order3.indexOf('a')}"]`);
  await feedbackIs('right', 'stop 3 (click)');
  await w.shot(page, 'stop3-right');
  await goOn();
  await stretchShot(3, 2.4);

  // ── 6. the parcels: ← → and Entrée, a wrong one ──
  at = await arrive();
  w.expect(at === 'parcels', `stop 4 is the parcels (${at})`);
  await page.waitForTimeout(700);
  const order4 = await order();
  w.check(order4.join() !== order3.join(), `stop 4: the parcels are dealt in a new order (${order3.join(' ')} → ${order4.join(' ')})`);
  const k3 = order4.indexOf('b'); // « 3 », a wrong one
  for (let i = 0; i < k3; i += 1) await page.keyboard.press('ArrowRight');
  w.check((await page.getAttribute('.cj-sparcel.is-sel', 'data-cj-choice-id')) === 'b', 'stop 4: → moves the choice to the parcel « 3 »');
  await page.keyboard.press('Enter');
  const fb4 = await feedbackIs('wrong', 'stop 4 (keys)');
  const marked = await page.$$eval('.is-right, [data-cj-sparcel]', (ns) => ns.length);
  w.check(marked === 0 && !/\b6\b/.test(fb4.replace(/6\s*×/g, '')), 'stop 4: a wrong choice never marks or names the right parcel');
  await w.shot(page, 'stop4-wrong');
  await goOn(true);
  await stretchShot(4, 2.0);

  // ── 7. the parcels: « Pas sûr » ──
  at = await arrive();
  w.expect(at === 'parcels', `stop 5 is the parcels (${at})`);
  const starsBefore = Number(await page.getAttribute('[data-cj-stars]', 'data-cj-stars'));
  await page.click('[data-cj-unsure]');
  await feedbackIs('unsure', 'stop 5 (« Pas sûr »)');
  w.check(await page.isVisible('[data-cj-fb-rule]'), 'stop 5: « Pas sûr » gets the rule');
  await w.shot(page, 'stop5-unsure');
  w.check(Number(await page.getAttribute('[data-cj-stars]', 'data-cj-stars')) >= starsBefore + 1, 'stop 5: « Pas sûr » gives a star');
  await goOn();
  await stretchShot(5, 2.6);

  // ── 8. the parcels: a number key ──
  at = await arrive();
  w.expect(at === 'parcels', `stop 6 is the parcels (${at})`);
  await page.waitForTimeout(700);
  const order6 = await order();
  await page.keyboard.press(String(order6.indexOf('a') + 1));
  await feedbackIs('right', 'stop 6 (number key)', { look: false });
  await goOn();
  await stretchShot(6, 2.2);

  // ── 9. a long choice: big keys at a shelter ──
  at = await arrive();
  w.expect(at === 'buttons', `stop 7: a choice too long for a parcel is asked as big keys (${at})`);
  await page.waitForTimeout(400);
  await w.shot(page, 'stop7-buttons');
  await page.locator('[data-cj-choice]', { hasText: 'n’ont que 1' }).click();
  await feedbackIs('right', 'stop 7', { look: false });
  await goOn();
  await stretchShot(7, 3.0);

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
  let laidOff = 0;
  let askedOff = 0;
  for (let i = 0; i < 6; i += 1) {
    at = await arrive().catch(() => 'left');
    if (at !== 'typed' && at !== 'buttons' && at !== 'parcels') break;
    if (i === 0) {
      await w.shot(page, 'point-stop');
      // his own key takes the game between the questions away: the next stops come with no stretch laid
      await page.click('[data-cj-fun]');
      w.check((await page.getAttribute('[data-cj-fun]', 'data-cj-fun')) === 'off', 'game key: off after his click');
      w.check((await page.evaluate(() => localStorage.getItem('sa:compass:fun'))) === '0', 'game key: his choice is kept');
      laidOff = await page.evaluate(() => window.__cj.designs().length);
    }
    if (i === 1) await w.shot(page, 'point-stop-no-game');
    await answerAny(at);
    askedOff += i > 0 ? 1 : 0;
  }
  const laidEnd = await page.evaluate(() => window.__cj?.designs().length ?? -1);
  w.check(askedOff >= 1 && (laidEnd === -1 || laidEnd === laidOff), `game key off: ${askedOff} more question(s) asked and no stretch laid (${laidOff} → ${laidEnd})`);
  if (await page.$('[data-cj-terminus]')) await w.shot(page, 'point-terminus');
  await page.waitForURL(/\/espace\/plan/, { timeout: 20000 }).catch(() => {});
  w.check(urls.some((u) => /\/espace\/plan\?fait=1$/.test(u)), `point: after its questions, back to /espace/plan?fait=1 (${urls.join(' → ')})`);

  // ── 14. a point with no question ──
  urls.length = 0;
  await page.goto(`${BASE}/espace/boussole?point=chapitre-inconnu`, { waitUntil: 'domcontentloaded' });
  await page.waitForURL(/fait=0/, { timeout: 30000 }).catch(() => {});
  w.check(urls.some((u) => /\/espace\/plan\?fait=0$/.test(u)), `point with no question: straight back to /espace/plan?fait=0 (${urls.join(' → ')})`);

  // ── the whole walk ──
  w.check(stoppedAt.length >= 20 && stoppedAt.every((m) => m === 'stopped'), `every question was asked with the bike stopped (${stoppedAt.length} questions: ${[...new Set(stoppedAt)].join(', ')})`);
  w.check(DESIGNS_SEEN.size === 6, `every stretch design was met (${[...DESIGNS_SEEN].join(', ')})`);
});
