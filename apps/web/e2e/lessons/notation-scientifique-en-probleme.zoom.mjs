/**
 * The walk of lesson `notation-scientifique-en-probleme` in « Le Grand Zoom » (`e2e/grand-zoom.mjs --lesson=…`): one
 * function per MACHINE step of its yard (`world/yard.js`), each playing EVERY level BY HAND — real clicks on the
 * machine's buttons — a WRONG answer first on each level (then: it is counted, HIS setting stays on the screen, nothing
 * Zéro says gives the right one), then the right one.
 *   k1 « Le phare »          `machines.js › beam`: the exponent set with « − un cran » / « + un cran », « Envoyer ▸ »;
 *                            a wrong exponent: the beam stops at HIS number, before or after the target
 *   k2 « Le calculateur »    `machines.js › sci`, three products: a number in front, the exponent with « − » / « + »,
 *   k3 « Combien de fois ? » « Valider ▸ »; the wrong answer is the raw one (« 20 × 10⁵ ») when it differs from the
 *                            scientific one, else the right number in front with an exponent one off
 * The numbers are the yard's (`TARGETS`, `PRODUCTS`, `RATIOS`), the values RECOMPUTED HERE as `grandZoom/rules.js ›
 * beamOf, sciOf` compute them (the walk runs in Node and imports no lesson file).
 * THE CONTRACT (`grand-zoom.mjs`): `export default { machines: { <stepId>: async ({ page, w, shot, until, state }) } }`,
 * called when the machine of `<stepId>` is open; it returns once its last level is answered.
 * NOT RUN YET (written 2026-12-03 without a dev server: every hook read from the code, none seen in a browser).
 */
import { COUNTER } from '../lib/counter.mjs';

const TARGETS = [
  { a: 3.84, e: 5, name: 'la Lune' },
  { a: 2, e: -6, name: 'la bactérie' },
  { a: 1.5, e: 8, name: 'le Soleil' },
];
const PRODUCTS = [
  { a: 3, m: 4, b: 2, n: 3, op: 'prod' },
  { a: 5, m: 3, b: 4, n: 2, op: 'prod' },
  { a: 2.5, m: 6, b: 4, n: -2, op: 'prod' },
];
const RATIOS = [
  { a: 8, m: 7, b: 2, n: 3, op: 'quot' },
  { a: 1.4, m: 9, b: 7, n: 6, op: 'quot' },
  { a: 6, m: -3, b: 3, n: -6, op: 'quot' },
];

const round = (v, p) => Math.round(v * 10 ** p) / 10 ** p;
/** As `rules.js › sciOf`: the raw result (mantissas and powers apart) and the scientific one. */
function sciOf({ a, m, b, n, op }) {
  const rawC = round(op === 'prod' ? a * b : a / b, 6);
  const rawE = op === 'prod' ? m + n : m - n;
  const shift = rawC >= 10 ? 1 : rawC < 1 ? -1 : 0;
  return { rawC, rawE, c: round(rawC / 10 ** shift, 6), e: rawE + shift };
}
/** As `rules.js › beamOf`: the track goes from e − 3 to e + 3. */
const beamOf = ({ e }) => ({ lo: e - 3, hi: e + 3 });
/** A number as `frTex` writes it in the formulas' TeX (the KaTeX annotation the page keeps): « 3{,}84 ». */
const frTex = (v) => String(v).replace('.', '{,}');

const MACH = '#il-mach';
const pause = (page, ms = 80) => page.waitForTimeout(ms);
/** Waits until the plate of the open machine reads « … — k / N ». */
const levelUp = (until, k, N) =>
  until(
    ([kk, NN, re]) => {
      const g = new RegExp(`—\\s*${re}`).exec(document.querySelector('#il-mach .gz-plate h4')?.textContent ?? '');
      return Boolean(g) && Number(g[1]) === kk && Number(g[2]) === NN;
    },
    [k, N, COUNTER],
  );
/** The exponent he has set: the machine writes it on Zéro's chest (`chest(String(S.n))`). */
const exponent = async (page) => Number((await page.locator('#il-chest').textContent()).replace('−', '-'));
/** Sets the exponent to `target` by real clicks on the machine's two buttons, then checks the chest reads it. */
async function exponentTo(page, w, target, label) {
  for (let guard = 0; guard < 40; guard += 1) {
    const now = await exponent(page);
    if (now === target) break;
    await page.click(`${MACH} [data-gz-step="${now < target ? 1 : -1}"]`);
    await pause(page);
  }
  w.check((await exponent(page)) === target, `${label}: the exponent set by hand to ${target}`);
}
/** What Zéro says, the sign and the chest, with the TeX each formula keeps: none may hold the right answer. */
const shownText = (page) =>
  page.evaluate(() => ['#il-sayt', '#il-signeq'].map((s) => document.querySelector(s)?.textContent ?? '').join(' | '));
/** Waits until the counter of misses moved past `before`. */
const missed = (until, before) => until((b) => window.__zoom.state().miss > b, before, 8000);

// ───────────────────────── k1 « Le phare » (the beam) ─────────────────────────
async function beamByHand({ page, w, shot, until, state }) {
  for (const [i, t] of TARGETS.entries()) {
    const tag = `k1 ${i + 1}/${TARGETS.length}`;
    await levelUp(until, i + 1, TARGETS.length);
    await pause(page, 600);
    const { lo, hi } = beamOf(t);
    w.check(
      (await exponent(page)) >= lo && (await exponent(page)) <= hi,
      `${tag}: the track runs from 10^${lo} to 10^${hi}`,
    );
    // a wrong exponent: one notch too small (the beam stops BEFORE the target)
    const wrong = t.e - 1;
    await exponentTo(page, w, wrong, `${tag} (wrong)`);
    const m0 = (await state()).miss;
    await page.click(`${MACH} [data-gz-fire]`);
    await missed(until, m0);
    await pause(page, 300);
    w.check((await state()).miss === m0 + 1, `${tag}: an exponent ${wrong} for ${t.name}: counted`);
    w.check((await exponent(page)) === wrong, `${tag}: HIS exponent ${wrong} stays set after the miss`);
    const [beam, goal] = await Promise.all([
      page.locator(`${MACH} [data-gz-beam]`).boundingBox(),
      page.locator(`${MACH} .gz-goal`).boundingBox(),
    ]);
    w.check(
      beam && goal && beam.x + beam.width < goal.x + goal.width / 2,
      `${tag}: the beam stops at HIS number, before ${t.name}`,
    );
    const said = await shownText(page);
    w.check(/bien avant/.test(said), `${tag}: Zéro says where HIS beam stops (« bien avant »)`);
    w.check(!said.includes(`10^{${t.e}}`), `${tag}: nothing shows the exponent ${t.e} after the miss`);
    await shot(`k1-${i + 1}-wrong`);
    // the right one
    await exponentTo(page, w, t.e, `${tag} (right)`);
    await page.click(`${MACH} [data-gz-fire]`);
    await until(() => /Touché/.test(document.querySelector('#il-sayt')?.textContent ?? ''), null, 8000);
    w.check((await state()).miss === m0 + 1, `${tag}: the right exponent ${t.e} is not counted as a miss`);
    await shot(`k1-${i + 1}-right`);
  }
}

// ───────────────────────── k2, k3 (the calculator) ─────────────────────────
const sciByHand = (items, step) =>
  async function sciMachine({ page, w, shot, until, state }) {
    for (const [i, item] of items.entries()) {
      const tag = `${step} ${i + 1}/${items.length}`;
      const d = sciOf(item);
      await levelUp(until, i + 1, items.length);
      await pause(page, 500);
      // the wrong answer: the raw one when it differs (the same number, not a scientific notation), else one rank off
      const raw = d.rawC !== d.c;
      const [wc, we] = raw ? [d.rawC, d.rawE] : [d.c, d.e - 1];
      await page.click(`${MACH} [data-gz-c="${wc}"]`);
      await pause(page);
      w.check(
        (await page.locator(`${MACH} [data-gz-c="${wc}"].gz-sel`).count()) === 1,
        `${tag}: the number ${wc} chosen by hand`,
      );
      await exponentTo(page, w, we, `${tag} (wrong)`);
      const m0 = (await state()).miss;
      await page.click(`${MACH} [data-gz-ok]`);
      await missed(until, m0);
      await pause(page, 300);
      w.check((await state()).miss === m0 + 1, `${tag}: ${wc} × 10^${we}: counted`);
      w.check(
        (await page.locator(`${MACH} [data-gz-c="${wc}"].gz-sel`).count()) === 1 && (await exponent(page)) === we,
        `${tag}: HIS number ${wc} and HIS exponent ${we} stay set after the miss`,
      );
      const said = await shownText(page);
      w.check(
        !said.includes(`${frTex(d.c)} \\times 10^{${d.e}}`),
        `${tag}: nothing shows ${d.c} × 10^${d.e} after the miss`,
      );
      if (raw)
        w.check(
          /pas une notation scientifique/.test(said),
          `${tag}: Zéro says HIS number is not a scientific notation`,
        );
      await shot(`${step}-${i + 1}-wrong`);
      // the right one
      await page.click(`${MACH} [data-gz-c="${d.c}"]`);
      await pause(page);
      await exponentTo(page, w, d.e, `${tag} (right)`);
      await page.click(`${MACH} [data-gz-ok]`);
      await until(() => /^\s*Oui/.test(document.querySelector('#il-sayt')?.textContent ?? ''), null, 8000);
      w.check((await state()).miss === m0 + 1, `${tag}: ${d.c} × 10^${d.e} is not counted as a miss`);
      await shot(`${step}-${i + 1}-right`);
    }
  };

export default {
  machines: {
    k1: beamByHand,
    k2: sciByHand(PRODUCTS, 'k2'),
    k3: sciByHand(RATIOS, 'k3'),
  },
};
