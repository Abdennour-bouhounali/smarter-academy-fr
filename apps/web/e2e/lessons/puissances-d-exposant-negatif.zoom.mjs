/**
 * The walk of lesson `puissances-d-exposant-negatif` in « Le Grand Zoom » (`e2e/grand-zoom.mjs --lesson=…`): one function
 * per MACHINE step of its yard (`world/yard.js`), each playing EVERY level BY HAND — real drags, clicks — a WRONG answer
 * first on each level (then: it is counted, HIS setting stays on the screen, nothing Zéro says gives the right one), then
 * the right one.
 *   k1 « Le treuil »              `machines.js › winch` (WINCH.quotient): every pair by a real drag of a wheel « × a »
 *   k2 « Sous l’étage 1 »         onto a wheel « ÷ a » (k3: « Déplier » first), then a flag on a WRONG floor — the cabin
 *   k3 « Les puissances dépliées » goes to HIS floor and stays there —, then the right floor
 *   k4 « Le compteur »            `machines.js › counter`: the exponent with « − » / « + », « Valider ▸ »; the wrong one
 *                                 is the classic slip of each item (exponents multiplied, added for a quotient, …)
 * The walk itself plays k1's FIRST level by hand (its « first machine is a winch » part): k1 here goes on from the level
 * that is open when it is called. The numbers are the yard's (`WINCH`, `COUNTER`), the exponents RECOMPUTED HERE as
 * `grandZoom/rules.js › winchOf, ruleOf` compute them (the walk runs in Node and imports no lesson file).
 * THE CONTRACT (`grand-zoom.mjs`): `export default { machines: { <stepId>: async ({ page, w, shot, until, state }) } }`.
 */
import { COUNTER as COUNTER_RE, counterOf } from '../lib/counter.mjs';

const WINCH = {
  quotient: [
    { a: 10, m: 3, n: 5 },
    { a: 10, m: 4, n: 1 },
    { a: 3, m: 2, n: 4 },
  ],
  inverse: [
    { a: 2, m: 2, n: 5 },
    { a: 10, m: 0, n: 2 },
    { a: 5, m: 0, n: 3 },
  ],
  definition: [
    { a: 10, m: 2, n: 4, prod: true },
    { a: 2, m: 1, n: 4, prod: true },
    { a: 3, m: 4, n: 2, prod: true },
  ],
};
const COUNTER = [
  { a: 10, m: 12, n: -9, op: 'prod' },
  { a: 7, m: 5, n: 8, op: 'quot' },
  { a: 2, m: 3, n: 4, op: 'pow' },
  { a: 10, m: -4, n: -3, op: 'prod' },
];
/** As `rules.js › ruleOf`. */
const ruleE = ({ m, n, op }) => (op === 'prod' ? m + n : op === 'quot' ? m - n : m * n);
/** The classic slip of an item, inside the counter's range [−30, 30]. */
const slipOf = ({ m, n, op }) => {
  const s = op === 'prod' ? m * n : op === 'quot' ? m + n : m + n;
  return Math.abs(s) <= 30 && s !== ruleE({ m, n, op }) ? s : ruleE({ m, n, op }) + 1;
};

const MACH = '#il-mach';
const pause = (page, ms = 80) => page.waitForTimeout(ms);
/** The level the open machine's plate reads: « … k / N ». */
const levelOf = async (page) => {
  const h = (await page.locator(`${MACH} .gz-plate h4`).first().textContent()) ?? '';
  const g = counterOf(h);
  return g ? [g[0], g[1], h] : [0, 0, h];
};
/** Waits until level `k` of the open machine is gone (the next one is open, or the machine is closed). */
const nextLevel = (until, k) =>
  until(
    ([kk, re]) => {
      if (window.__zoom.state().mode !== 'machine') return true;
      const h = document.querySelector('#il-mach .gz-plate h4')?.textContent ?? '';
      const g = new RegExp(re).exec(h);
      return Boolean(g) && Number(g[1]) !== kk;
    },
    [k, COUNTER_RE],
    15000,
  );
const said = (page) =>
  page.evaluate(() => ['#il-sayt', '#il-signeq'].map((s) => document.querySelector(s)?.textContent ?? '').join(' | '));
const missed = (until, before) => until((b) => window.__zoom.state().miss > b, before, 8000);
const chestNum = async (page) => Number((await page.locator('#il-chest').textContent()).replace('−', '-'));
const mid = async (page, sel) => {
  const r = await page.locator(sel).first().boundingBox();
  return [r.x + r.width / 2, r.y + r.height / 2];
};
/** A real click of the mouse at the middle of what `sel` names — never a scroll to bring it into view: what a student
 * cannot see, he cannot click. */
async function press(page, w, sel) {
  const r = await page.locator(sel).first().boundingBox();
  const inside = r && r.y >= 0 && r.y + r.height <= 768 && r.x >= 0 && r.x + r.width <= 1366;
  if (!inside) w.check(false, `${sel} is in the window, where a student can click it (${JSON.stringify(r)})`);
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
}
/** Nothing of the page is scrolled (an element's scrollTop / scrollLeft, the window). */
const scrolled = (page) =>
  page.evaluate(() =>
    [document.scrollingElement, ...document.querySelectorAll('body *')]
      .filter((e) => e && (e.scrollTop || e.scrollLeft))
      .map(
        (e) => `${e.tagName.toLowerCase()}#${e.id}.${String(e.className).split(' ')[0]}:${e.scrollTop},${e.scrollLeft}`,
      ),
  );
/** A real drag with the mouse, from a point to a point. */
async function dragTo(page, a, b) {
  await page.mouse.move(...a);
  await page.mouse.down();
  await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 5 });
  await page.mouse.move(...b, { steps: 5 });
  await page.mouse.up();
  await pause(page, 500);
}
/** Is the cabin standing in the row of floor `k`? */
async function cabinAt(page, k) {
  const [cab, row] = await Promise.all(
    [`${MACH} [data-gz-cab]`, `${MACH} [data-gz-floor="${k}"]`].map((s) => page.locator(s).boundingBox()),
  );
  const y = cab.y + cab.height / 2;
  return y > row.y && y < row.y + row.height;
}

// ───────────────────────── k1, k2, k3: the winch ─────────────────────────
const winchByHand = (levels, step) =>
  async function winchMachine({ page, w, shot, until, state }) {
    // the walk may have answered the open level already (k1's first, by its own hands): wait for the next one
    if ((await page.locator(`${MACH} .gz-fl.gz-flag`).count()) > 0) await nextLevel(until, (await levelOf(page))[0]);
    for (;;) {
      if ((await state()).mode !== 'machine') return;
      const [k, N] = await levelOf(page);
      w.check(N === levels.length, `${step}: ${N} levels on the plate (the yard has ${levels.length})`);
      const lv = levels[k - 1];
      const e = lv.m - lv.n;
      const tag = `${step} ${k}/${N}`;
      await pause(page, 400);
      if (lv.prod) {
        // folded: a flag now is refused WITHOUT a miss — the machine says to unfold
        const m0 = (await state()).miss;
        await press(page, w, `${MACH} [data-gz-floor="${e}"]`);
        await pause(page, 400);
        w.check(
          (await state()).miss === m0 && /Déplie d’abord/.test(await said(page)),
          `${tag}: a flag before unfolding: refused, not counted, Zéro says to unfold`,
        );
        await press(page, w, `${MACH} [data-gz-unfold]`);
        await pause(page, 500);
        w.check(
          (await page.locator(`${MACH} .gz-wh`).count()) === lv.m + lv.n,
          `${tag}: unfolded by hand: ${lv.m} + ${lv.n} wheels`,
        );
      }
      // a wheel dropped on its own row: the machine reacts, no pair goes
      if (lv.m && lv.n && k === 2) {
        const up = await mid(page, `${MACH} .gz-wh.gz-up:not(.gz-gone)`);
        const m0 = (await state()).miss;
        await dragTo(page, up, [up[0] + 40, up[1]]);
        w.check(
          (await page.locator(`${MACH} .gz-wh.gz-up`).count()) === lv.m && (await state()).miss === m0,
          `${tag}: a wheel « × » dropped on its own row: nothing cancels, not counted`,
        );
      }
      const pairs = Math.min(lv.m, lv.n);
      for (let p = 0; p < pairs; p += 1) {
        const [a, b] = [
          await mid(page, `${MACH} .gz-wh.gz-up:not(.gz-gone)`),
          await mid(page, `${MACH} .gz-wh.gz-dn:not(.gz-gone)`),
        ];
        await dragTo(page, a, b);
      }
      const left = await page.locator(`${MACH} .gz-wh`).count();
      w.check(
        left === Math.abs(e) && (await chestNum(page)) === e,
        `${tag}: ${pairs} real drag(s): ${left} wheel(s) remain, the chest reads ${e}`,
      );
      // the wrong flag: the other side of 1 on one level, one floor too close to 1 on the next
      const wrong = k % 2 ? -e : e - Math.sign(e);
      const m0 = (await state()).miss;
      await press(page, w, `${MACH} [data-gz-floor="${wrong}"]`);
      await missed(until, m0);
      await pause(page, 400);
      w.check((await state()).miss === m0 + 1, `${tag}: a flag on ${lv.a}^${wrong}: counted`);
      w.check(
        (await cabinAt(page, wrong)) && !(await cabinAt(page, e)),
        `${tag}: the cabin is on HIS floor ${wrong} and stays there, not on ${e}`,
      );
      const words = await said(page);
      w.check(
        !words.includes(`${lv.a}^{${e}}`) && !/s’arrête à/.test(words),
        `${tag}: nothing Zéro says or the sign shows gives ${lv.a}^${e} (« ${words.slice(0, 70)}… »)`,
      );
      const sc = await scrolled(page);
      w.check(sc.length === 0, `${tag}: nothing of the page is scrolled${sc.length ? ' — ' + sc.join(' | ') : ''}`);
      await shot(`${step}-${k}-wrong`);
      await pause(page, 300);
      await press(page, w, `${MACH} [data-gz-floor="${e}"]`);
      await until(() => /^\s*Oui/.test(document.querySelector('#il-sayt')?.textContent ?? ''), null, 10000);
      w.check(
        (await state()).miss === m0 + 1 && (await cabinAt(page, e)),
        `${tag}: the right floor ${e}: the cabin is there, not counted`,
      );
      await shot(`${step}-${k}-right`);
      await nextLevel(until, k);
      if (k === N) return;
    }
  };

// ───────────────────────── k4: the counter ─────────────────────────
async function exponentTo(page, w, target, label) {
  for (let guard = 0; guard < 60; guard += 1) {
    const now = await chestNum(page);
    if (now === target) break;
    await press(page, w, `${MACH} [data-gz-step="${now < target ? 1 : -1}"]`);
    await pause(page, 40);
  }
  w.check((await chestNum(page)) === target, `${label}: the exponent set by hand to ${target}`);
}
async function counterByHand({ page, w, shot, until, state }) {
  for (;;) {
    if ((await state()).mode !== 'machine') return;
    const [k, N] = await levelOf(page);
    w.check(N === COUNTER.length, `k4: ${N} items on the plate (the yard has ${COUNTER.length})`);
    const it = COUNTER[k - 1];
    const e = ruleE(it);
    const slip = slipOf(it);
    const tag = `k4 ${k}/${N}`;
    await pause(page, 400);
    await exponentTo(page, w, slip, `${tag} (wrong)`);
    const m0 = (await state()).miss;
    await press(page, w, `${MACH} [data-gz-ok]`);
    await missed(until, m0);
    await pause(page, 300);
    w.check((await state()).miss === m0 + 1, `${tag}: ${it.a}^${slip}: counted`);
    w.check((await chestNum(page)) === slip, `${tag}: HIS exponent ${slip} stays set after the miss`);
    const words = await said(page);
    w.check(!words.includes(`${it.a}^{${e}}`), `${tag}: nothing shows ${it.a}^${e} after the miss`);
    await shot(`k4-${k}-wrong`);
    await exponentTo(page, w, e, `${tag} (right)`);
    await press(page, w, `${MACH} [data-gz-ok]`);
    await until(() => /^\s*Oui/.test(document.querySelector('#il-sayt')?.textContent ?? ''), null, 8000);
    w.check((await state()).miss === m0 + 1, `${tag}: ${it.a}^${e} is not counted as a miss`);
    await shot(`k4-${k}-right`);
    await nextLevel(until, k);
    if (k === N) return;
  }
}

export default {
  machines: {
    k1: winchByHand(WINCH.quotient, 'k1'),
    k2: winchByHand(WINCH.inverse, 'k2'),
    k3: winchByHand(WINCH.definition, 'k3'),
    k4: counterByHand,
  },
};
