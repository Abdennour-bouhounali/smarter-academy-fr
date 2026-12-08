/**
 * The walk of lesson `racine-carree-en-probleme` in « Le Grand Zoom » (`e2e/grand-zoom.mjs --lesson=…`): one function per
 * MACHINE step of its yard (`world/yard.js`) — all three are « Le câble » (`machines.js › cable`) — each playing EVERY item
 * BY HAND with real drags and clicks, a WRONG move first at each phase it has (then: it is counted, HIS choice stays on
 * the screen, nothing Zéro says gives the right one), then the right one:
 *   1 · son carré   (a triangle only) a LENGTH dragged into the frame first, then the two squares, by real drags
 *   2 · the ruler   a wrong interval first, then the one where the square passes the area — twice (units, tenths)
 *   3 · the length  a wrong length first (not the nearest / another precision / the exact value where an
 *                   approximation is asked — or the reverse): the side is drawn at HIS length; then the right one
 *   k1 « Le carré » (SQUARES), k2 « Le câble » (CABLES), k3 « La commande » (ORDERS: exact, unit, hundredth)
 * The walk itself plays k1's FIRST square by hand: k1 here goes on from the item that is open when it is called.
 * The numbers are the yard's, the values RECOMPUTED HERE as `grandZoom/rules.js › cableOf, cutOf, ticksOf,
 * intervalOf` compute them (the walk runs in Node and imports no lesson file).
 * THE CONTRACT (`grand-zoom.mjs`): `export default { machines: { <stepId>: async ({ page, w, shot, until, state }) } }`.
 */
import { COUNTER, counterOf } from '../lib/counter.mjs';

const SQUARES = [{ area: 30 }, { area: 12 }, { area: 55 }];
const CABLES = [
  { dx: 4, dy: 2 },
  { dx: 5, dy: 3 },
  { dx: 6, dy: 5 },
];
const ORDERS = [
  { dx: 3, dy: 2, ask: 'exact' },
  { area: 50, ask: 'unit' },
  { dx: 6, dy: 2, ask: 'hundredth' },
];

const round = (n, p = 9) => Math.round(n * 10 ** p) / 10 ** p;
/** As `rules.js › cableOf, cutOf`: the square, the root, the length asked and the wrong one played first. */
function cutOf({ dx = 0, dy = 0, area = null, ask = 'tenth' }) {
  const A2 = area ?? dx * dx + dy * dy;
  const root = Math.sqrt(A2);
  const near = (p) => round(Math.round(root * 10 ** p) / 10 ** p, p);
  const far = (p) => {
    const lo = round(Math.floor(root * 10 ** p) / 10 ** p, p);
    return near(p) === lo ? round(Math.ceil(root * 10 ** p) / 10 ** p, p) : lo;
  };
  const P = { unit: 0, tenth: 1, hundredth: 2 };
  // the wrong one: an approximation where the exact value is asked, else the other neighbour at the asked precision
  return ask === 'exact'
    ? { A2, root, right: 'exact', wrong: near(1), kind: 'approx' }
    : { A2, root, right: near(P[ask]), wrong: far(P[ask]), kind: 'far' };
}
const ticksOf = (lo, step) => Array.from({ length: 11 }, (_, i) => round(lo + i * step, 2));
const squareOf = (t) => round(t * t, 4);
const intervalOf = (ticks, A2) => ticks.findIndex((t, i) => i < 10 && squareOf(t) < A2 && A2 < squareOf(ticks[i + 1]));
/** A number in TeX, the French way (`rules.js › frTex`, short numbers only). */
const frTex = (v) => String(v).replace('.', '{,}');

const MACH = '#il-mach';
const pause = (page, ms = 80) => page.waitForTimeout(ms);
const missed = (until, before) => until((b) => window.__zoom.state().miss > b, before, 8000);
/** The text of the given places as it was written: each formula back to its TeX (« $5{,}4$ »), the rest as is. */
const sourceOf = (page, sels) =>
  page.evaluate(
    (ss) =>
      ss
        .map((s) => {
          const el = document.querySelector(s)?.cloneNode(true);
          if (!el) return '';
          el.querySelectorAll('.katex').forEach((k) => {
            k.replaceWith(`$${k.querySelector('annotation')?.textContent ?? ''}$`);
          });
          return el.textContent;
        })
        .join(' | '),
    sels,
  );
const zeroSays = (page) => sourceOf(page, ['#il-sayt']);
/** Does the text hold the TeX number `t` on its own (not inside a longer number)? */
const hasNumber = (text, t) => {
  const esc = t.replace(/[{}\\^]/g, (ch) => `\\${ch}`);
  return new RegExp(`(^|[^0-9,}])${esc}(?![0-9{])`).test(text);
};
const titleOf = async (page) => (await page.locator(`${MACH} [data-gz-p3] h4`).first().textContent()) ?? '';
const itemOf = async (page) => {
  return counterOf(await titleOf(page), '—\\s*') ?? [0, 0];
};
/** Waits until item `k` is gone (the next one is open, or the machine is closed). */
const nextItem = (until, k) =>
  until(
    ([kk, re]) => {
      if (window.__zoom.state().mode !== 'machine') return true;
      const g = new RegExp(`—\\s*${re}`).exec(document.querySelector('#il-mach [data-gz-p3] h4')?.textContent ?? '');
      return Boolean(g) && Number(g[1]) !== kk;
    },
    [k, COUNTER],
    15000,
  );
/** A real click of the mouse at the middle of what `sel` names — never a scroll to bring it into view. */
async function press(page, w, sel) {
  const r = await page.locator(sel).first().boundingBox();
  const inside = r && r.y >= 0 && r.y + r.height <= 768 && r.x >= 0 && r.x + r.width <= 1366;
  if (!inside) w.check(false, `${sel} is in the window, where a student can click it (${JSON.stringify(r)})`);
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
}
const mid = async (page, sel) => {
  const r = await page.locator(sel).first().boundingBox();
  return [r.x + r.width / 2, r.y + r.height / 2];
};
async function dragTo(page, a, b) {
  await page.mouse.move(...a);
  await page.mouse.down();
  await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 5 });
  await page.mouse.move(...b, { steps: 5 });
  await page.mouse.up();
  await pause(page, 500);
}
const scrolled = (page) =>
  page.evaluate(() =>
    [document.scrollingElement, ...document.querySelectorAll('body *')]
      .filter((e) => e && (e.scrollTop || e.scrollLeft))
      .map((e) => `${e.tagName.toLowerCase()}#${e.id}.${String(e.className).split(' ')[0]}:${e.scrollTop}`),
  );
/** The red cable as drawn now: its path, its drawn length (the machine's `data-gz-drawn`), its box on the screen. */
const cableNow = (page) =>
  page.evaluate(() => {
    const p = document.querySelector('#il-mach [data-gz-cable]');
    const b = p.getBoundingClientRect();
    return {
      d: p.getAttribute('d'),
      px: Number(p.dataset.gzDrawn),
      box: { bottom: Math.round(b.bottom), right: Math.round(b.right) },
      inWindow: b.left >= 0 && b.top >= 0 && b.right <= window.innerWidth && b.bottom <= window.innerHeight,
    };
  });
/** How long the red side / cable is drawn (px on the screen), 0 when not drawn. */
const drawn = async (page) => {
  const b = await page.locator(`${MACH} [data-gz-cable]`).first().boundingBox();
  return b ? Math.round(Math.hypot(b.width, b.height)) : 0;
};

const cableByHand = (items, step) =>
  async function cableMachine({ page, w, shot, until, state }) {
    // the walk may have answered the open item already (k1's first, by its own hands): wait for the next one
    if ((await page.locator(`${MACH} [data-gz-len]`).count()) > 0) await nextItem(until, (await itemOf(page))[0]);
    for (;;) {
      if ((await state()).mode !== 'machine') return;
      const [k, N] = await itemOf(page);
      w.check(N === items.length, `${step}: ${N} items on the plate (the yard has ${items.length})`);
      const it = items[k - 1];
      const c = cutOf(it);
      const tag = `${step} ${k}/${N}`;
      await pause(page, 500);
      const m0 = (await state()).miss;
      const misses = () => state().then((s) => s.miss - m0);

      // —— 1 · son carré (a triangle only) ——
      if (it.area == null) {
        const len = await mid(page, `${MACH} [data-gz-kind="len"]`);
        await dragTo(page, len, await mid(page, `${MACH} [data-gz-drop="sum"]`));
        await missed(until, m0);
        w.check(
          (await misses()) === 1 && (await page.locator(`${MACH} [data-gz-drop="sum"] .gz-pc`).count()) === 0,
          `${tag}: a LENGTH dragged into the frame: counted, it is not taken`,
        );
        const words = await sourceOf(page, ['#il-sayt', '#il-signeq']);
        w.check(!hasNumber(words, String(c.A2)), `${tag}: nothing gives x² = ${c.A2} after the miss`);
        await shot(`${step}-${k}-a-length-in-the-frame`);
        for (let p = 0; p < 2; p += 1)
          await dragTo(
            page,
            await mid(page, `${MACH} [data-gz-kind="sq"]`),
            await mid(page, `${MACH} [data-gz-drop="sum"]`),
          );
        w.check(
          (await page.locator(`${MACH} [data-gz-drop="sum"] .gz-pc`).count()) === 2 && (await misses()) === 1,
          `${tag}: the two squares dragged by hand into the frame, not counted`,
        );
        await until(() => document.querySelector('#il-mach [data-gz-gap]'), null, 8000);
        await pause(page, 300);
      }

      // —— 2 · the ruler: a wrong interval, then the right one, twice ——
      let [lo, stp] = [0, 1];
      for (let z = 0; z < 2; z += 1) {
        const ts = ticksOf(lo, stp);
        const right = intervalOf(ts, c.A2);
        w.check(right >= 0, `${tag}: √${c.A2} is on the ruler from ${lo} by ${stp}`);
        if (z === 0) {
          const wrong = right < 9 ? right + 1 : right - 1;
          const before = (await state()).miss;
          await press(page, w, `${MACH} [data-gz-gap="${wrong}"]`);
          await missed(until, before);
          await pause(page, 300);
          w.check(
            (await state()).miss === before + 1 && (await page.locator(`${MACH} [data-gz-gap]`).count()) === 10,
            `${tag}: the interval ${ts[wrong]}–${ts[wrong + 1]}: counted, the ruler does not zoom`,
          );
          const words = await zeroSays(page);
          w.check(
            hasNumber(words, frTex(ts[wrong])) && !hasNumber(words, `${frTex(ts[right])}^{2}`),
            `${tag}: Zéro speaks of HIS interval, never of ${ts[right]}–${ts[right + 1]} (« ${words.slice(0, 70)}… »)`,
          );
          w.check(
            (await page.locator(`${MACH} .gz-gap:not([class="gz-gap"])`).count()) === 0,
            `${tag}: no interval of the ruler is marked after the miss`,
          );
          await shot(`${step}-${k}-a-wrong-interval`);
        }
        await press(page, w, `${MACH} [data-gz-gap="${right}"]`);
        await pause(page, 900);
        [lo, stp] = [ts[right], stp / 10];
      }
      w.check((await page.locator(`${MACH} [data-gz-len]`).count()) === 3, `${tag}: three lengths are offered`);

      // —— 3 · the length: a wrong one, then the right one ——
      const before = (await state()).miss;
      await press(page, w, `${MACH} [data-gz-len="${c.wrong}"]`);
      await missed(until, before);
      await pause(page, 400);
      const his = await drawn(page);
      w.check(
        (await state()).miss === before + 1 &&
          his > 20 &&
          (await page.locator(`${MACH} [data-gz-len="${c.wrong}"]`).isDisabled()),
        `${tag}: the length ${c.wrong} (${c.kind}): counted, the side stays drawn at HIS length (${his} px), his button is spent`,
      );
      // the sign keeps HIS bracket from the ruler; what must not appear is the length asked, in Zéro's words
      const words = await zeroSays(page);
      const rightTex = c.right === 'exact' ? `\\sqrt{${c.A2}}` : frTex(c.right);
      w.check(
        !hasNumber(words, rightTex),
        `${tag}: nothing Zéro says gives the length ${c.right} (« ${words.slice(0, 80)}… »)`,
      );
      const hisCut = await cableNow(page);
      const sc = await scrolled(page);
      w.check(sc.length === 0, `${tag}: nothing of the page is scrolled${sc.length ? ' — ' + sc.join(' | ') : ''}`);
      await shot(`${step}-${k}-a-wrong-length`);
      await press(page, w, `${MACH} [data-gz-len="${c.right}"]`);
      await until(
        () => /C’est le côté|Le câble tient|^\s*Oui/.test(document.querySelector('#il-sayt')?.textContent ?? ''),
        null,
        8000,
      );
      w.check((await state()).miss === before + 1, `${tag}: the length ${c.right} is not counted as a miss`);
      // HIS cable was drawn as HIS: too long → longer than the right one, past the anchor; too short → shorter
      const rightCut = await cableNow(page);
      const hisLen = c.wrong === 'exact' ? null : c.wrong;
      if (hisLen != null) {
        const long = hisLen > c.root;
        w.check(
          hisCut.d !== rightCut.d &&
            (long ? hisCut.px >= rightCut.px + 25 : hisCut.px <= rightCut.px - 25) &&
            hisCut.inWindow,
          `${tag}: HIS cable ${hisLen} was drawn ${long ? 'TOO LONG, past the anchor' : 'too short'} (${hisCut.px} px against ${rightCut.px} px for the right one), inside the window`,
        );
        if (long)
          w.check(
            hisCut.box.right > rightCut.box.right + 8,
            `${tag}: the too-long cable runs on past the anchor (its right edge ${hisCut.box.right} > ${rightCut.box.right})`,
          );
      }
      await shot(`${step}-${k}-right`);
      await nextItem(until, k);
      if (k === N) return;
    }
  };

export default {
  machines: {
    k1: cableByHand(SQUARES, 'k1'),
    k2: cableByHand(CABLES, 'k2'),
    k3: cableByHand(ORDERS, 'k3'),
  },
};
