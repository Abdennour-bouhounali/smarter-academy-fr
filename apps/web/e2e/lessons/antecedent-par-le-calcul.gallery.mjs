// THE WALK DESCRIPTOR of lesson `antecedent-par-le-calcul` (« La galerie des nombres », `e2e/number-gallery.mjs`):
// one function per MACHINE step of its yard (k1, k2, k3, all the `reverse` machine), each playing EVERY level by hand —
// real drags and clicks —, a WRONG answer first, a check that after it no element shows the right one, then the right
// answer; a screenshot at each state (`<step>-<level>-<state>`).
// The numbers below are the yard's (`world/yard.js`), written out here because a walk runs in Node and does not import
// the app's modules; `world/yard.test.js` proves them.
//   E2E_BASE=http://localhost:<port> E2E_SIZE=1366x768 node apps/web/e2e/number-gallery.mjs <outDir> --lesson=antecedent-par-le-calcul

/** The text of an element as the student sees it (KaTeX's hidden MathML copy left out); '' when absent. */
const seen = (page, sel) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return '';
    const c = el.cloneNode(true);
    c.querySelectorAll('.katex-mathml').forEach((n) => n.remove());
    return c.textContent.replace(/−/g, '-');
  }, sel);

/** True when `text` names the number `v` (« 2,5 », « -4 ») as a whole token: 7 is not in 17, 4,75 nor -7. */
const names = (text, v) => {
  const t = String(v).replace('.', ',');
  const esc = t.replace(/[-,]/g, (c) => `\\${c}`);
  return new RegExp(`(^|[^\\d,\\-])${esc}(?![\\d]|,\\d)`).test(text);
};

/** Waits for the open level `lv` (1-based) of the machine. */
const level = (until, lv) =>
  until((n) => !!document.querySelector(`#il-mach .ng-machine[data-ng-lv="${n}"][data-ng-done="0"]`), lv);
/** Waits for one more miss than `before`. */
const missed = (until, before) => until((n) => window.__gallery.state().miss > n, before);
/** Waits for the open level to be done. */
const solved = (until) => until(() => !!document.querySelector('#il-mach .ng-machine[data-ng-done="1"]'));

/** After a wrong answer: none of these places names the right number. */
async function nothingShows(page, w, right, label, places = ['#il-sayt', '#il-chest', '#il-chestw']) {
  for (const sel of places) {
    const text = await seen(page, sel);
    w.check(!names(text, right), `${label}: « ${sel} » does not show ${right} (« ${text.slice(0, 80)} »)`);
  }
}

/**
 * One pipe level: the slots filled in the WRONG order (the first module undone first), « Remonter », the forward
 * check refused; then the right order. `ops` = the function's two operations, `right` = the antecedent.
 */
async function pipe({ page, w, shot, until, state, dragTo, click }, step, lv, ops, right) {
  const UNDO = { times: 'div', div: 'times', plus: 'minus', minus: 'plus' };
  const [u0, u1] = ops.map(([k, n]) => `${UNDO[k]}${n}`); // undoing the first module, the last module
  await level(until, lv);
  await shot(`${step}-${lv}-open`);
  // wrong: under the LAST module he puts the undoing of the FIRST one
  await dragTo(`#il-mach [data-ng-tok="${u0}"]`, '#il-mach [data-ng-drop="last"]');
  await dragTo(`#il-mach [data-ng-tok="${u1}"]`, '#il-mach [data-ng-drop="first"]');
  await shot(`${step}-${lv}-wrong-set`);
  const before = (await state()).miss;
  await click('#il-mach [data-ng-go]');
  await missed(until, before);
  await shot(`${step}-${lv}-wrong`);
  const back = await seen(page, '#il-mach [data-ng-bulb="rin"]');
  w.check(back !== '' && !names(back, right), `${step} ${lv}: his result stays on the return bulb (« ${back} »)`);
  w.check(
    (await page.$eval('#il-mach [data-ng-drop="last"]', (g) => g.dataset.ngHas)) === u0,
    `${step} ${lv}: his module stays in its slot after the refusal`,
  );
  await nothingShows(page, w, right, `${step} ${lv} wrong`, ['#il-sayt', '#il-chest', '#il-mach [data-ng-bulb="rin"]']);
  // right: he swaps the two modules himself
  await dragTo(`#il-mach [data-ng-tok="${u1}"]`, '#il-mach [data-ng-drop="last"]');
  await dragTo(`#il-mach [data-ng-tok="${u0}"]`, '#il-mach [data-ng-drop="first"]');
  await shot(`${step}-${lv}-right-set`);
  await click('#il-mach [data-ng-go]');
  await solved(until);
  await shot(`${step}-${lv}-right`);
  const x = await page.$eval('#il-mach .ng-machine', (r) => r.dataset.ngX);
  w.check(Math.abs(Number(x) - right) < 1e-9, `${step} ${lv}: the pipe gives ${right} (${x})`);
}

/** Moves the stepper of a product level from its x to `to`, by real clicks. */
async function stepTo({ page, click }, to) {
  for (let i = 0; i < 20; i++) {
    const x = Number(await page.$eval('#il-mach .ng-machine', (r) => r.dataset.ngX));
    if (x === to) return;
    await click(`#il-mach [data-ng-step="${to > x ? '+' : '-'}"]`);
  }
}

/** One product level: « Noter » at x = 0 (not a zero: refused), then each zero noted. */
async function product(h, step, lv, zeros) {
  const { page, w, shot, until, state, click } = h;
  await level(until, lv);
  await shot(`${step}-${lv}-open`);
  await stepTo(h, 0);
  const before = (await state()).miss;
  await click('#il-mach [data-ng-go]');
  await missed(until, before);
  await shot(`${step}-${lv}-wrong`);
  for (const z of zeros)
    await nothingShows(page, w, z, `${step} ${lv} wrong`, ['#il-sayt', '#il-mach [data-ng-found]']);
  w.check(
    (await page.$eval('#il-mach .ng-machine', (r) => r.dataset.ngFound)) === '',
    `${step} ${lv}: a refused x is not noted`,
  );
  for (const [i, z] of zeros.entries()) {
    await stepTo(h, z);
    await shot(`${step}-${lv}-zero${i + 1}-set`);
    await click('#il-mach [data-ng-go]');
    if (i === 0) await shot(`${step}-${lv}-zero1`);
  }
  await solved(until);
  await shot(`${step}-${lv}-right`);
}

/** One check level: the reading dragged into the kiosk, the WRONG verdict, then the right one. */
async function check({ page, w, shot, until, state, dragTo, click }, step, lv, exact) {
  await level(until, lv);
  await shot(`${step}-${lv}-open`);
  await dragTo('#il-mach [data-ng-tok="read"]', '#il-mach [data-ng-drop="in"]');
  await until(() => !!document.querySelector('#il-mach [data-ng-verdict]:not([disabled])'));
  await shot(`${step}-${lv}-ran`);
  const [wrong, right] = exact ? ['approx', 'exact'] : ['exact', 'approx'];
  const before = (await state()).miss;
  await click(`#il-mach [data-ng-verdict="${wrong}"]`);
  await missed(until, before);
  await shot(`${step}-${lv}-wrong`);
  const marks = await page.$eval(`#il-mach [data-ng-verdict="${right}"]`, (b) => [...b.classList].join(' '));
  w.check(
    !/ng-(sel|good|ok|okglow|right)/.test(marks),
    `${step} ${lv}: the right verdict is not marked (« ${marks} »)`,
  );
  await click(`#il-mach [data-ng-verdict="${right}"]`);
  await solved(until);
  await shot(`${step}-${lv}-right`);
}

export default {
  machines: {
    // « Le ticket à l’envers »: g(x) = 4x + 3 = 31 → 7; p(x) = 6x − 4 = 32 → 6; m(x) = 6x + 5 = 20 → 2,5
    k1: async (h) => {
      await pipe(
        h,
        'k1',
        1,
        [
          ['times', 4],
          ['plus', 3],
        ],
        7,
      );
      await pipe(
        h,
        'k1',
        2,
        [
          ['times', 6],
          ['minus', 4],
        ],
        6,
      );
      await pipe(
        h,
        'k1',
        3,
        [
          ['times', 6],
          ['plus', 5],
        ],
        2.5,
      );
    },
    // « Les deux arrêts »: h(x) = (x − 3)(2x + 8) → 3 and −4; q(x) = (2x − 10)(x + 2) → −2 and 5
    k2: async (h) => {
      await product(h, 'k2', 1, [3, -4]);
      await product(h, 'k2', 2, [-2, 5]);
    },
    // « Vérifier une lecture »: v(5) = 19 exact; j(2,4) = 15,4 for 16, approximate; then the pipe j(x) = 16 → 2,5
    k3: async (h) => {
      await check(h, 'k3', 1, true);
      await check(h, 'k3', 2, false);
      await pipe(
        h,
        'k3',
        3,
        [
          ['times', 6],
          ['plus', 1],
        ],
        2.5,
      );
    },
  },
};
