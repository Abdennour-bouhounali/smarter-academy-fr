// The gestures of a place of kind `slope` (« Le parc dans les arbres », chapter « Trigonométrie »), shared by the
// walks of its lessons (`e2e/lessons/*.tunable.mjs`): what the figure writes, his handles set by each of the
// student's ways, a miss looked at (HIS answer played, no right answer told, ANOTHER question dealt), a goal played
// through, the one-launch question. A walk computes every answer itself; nothing here knows an answer.
import { flat, launch, rest, settled } from './tunableScreen.mjs';

export const say = async (H) => flat((await H.state()).say);
export const count = (H, sel) => H.page.locator(sel).count();
export const rad = (a) => (a * Math.PI) / 180;
export const SIDES = ['d', 'h', 'L'];
export const ROLES = ['hyp', 'adj', 'opp'];
export const FN = [Math.cos, Math.sin, Math.tan];
/** The two roles a line divides (0 cos, 1 sin, 2 tan): [top, bottom]. */
export const LINES = [
  ['adj', 'hyp'],
  ['opp', 'hyp'],
  ['opp', 'adj'],
];
export const rolesOf = (corner) =>
  corner === 'a' ? { hyp: 'L', adj: 'd', opp: 'h' } : { hyp: 'L', adj: 'h', opp: 'd' };

/** What the question GIVES: of each triangle, only the items written on the figure. */
export const givenOf = async (H) => {
  const n = (await H.scene()).nums;
  return { ...n, T: n.T.map((X) => Object.fromEntries(X.known.map((k) => [k, X[k]]))) };
};
/** What the figure writes: the lengths on the sides of triangle t, the degrees on its angles. */
export const figure = (H, t = 0) =>
  H.page.evaluate((tri) => {
    const g = document.querySelector(`[data-sl-tri="${tri}"]`);
    const lens = Object.fromEntries(
      [...g.querySelectorAll('[data-sl-side]')].map((s) => [s.dataset.slSide, s.dataset.slLen]),
    );
    const angles = Object.fromEntries(
      [...g.querySelectorAll('[data-sl-angle]')].map((s) => [s.dataset.slAngle, s.dataset.slDeg]),
    );
    return { lens, angles };
  }, t);

export async function focus(H, name) {
  for (let k = 0; k < 4; k += 1) {
    if ((await H.scene()).handle === name) return;
    await H.press('ArrowRight');
  }
}
/**
 * Sets his handles to `want` (in this order), each by one of the student's ways. A WORD: its 'button', the 'digit'
 * of its rank, or ↑ ('keys'). A NUMBER: digits typed ('type'), ↑ ↓ ('keys'), the − + 'buttons'.
 */
export async function setHis(H, want, hows, words = true) {
  for (const [i, [name, v]] of Object.entries(want).entries()) {
    const s = await H.scene();
    const now = s.his[name];
    if (v === now) continue;
    const how = hows[i % hows.length];
    if (words) {
      if (how === 'button') {
        await H.click(`[data-sl-num="${name}"] [data-sl-pick="${v}"]`);
        continue;
      }
      await focus(H, name);
      const list = await H.page.$$eval(`[data-sl-num="${name}"] [data-sl-pick]`, (b) =>
        b.map((x) => Number(x.dataset.slPick)),
      );
      if (how === 'digit') await H.press(String(list.indexOf(v) + 1));
      else
        for (let k = 0; k < list.length + 1; k += 1) {
          if ((await H.scene()).his[name] === v) break;
          await H.press('ArrowUp');
        }
      continue;
    }
    if (how === 'buttons') {
      const label = v > now ? 'plus' : 'moins';
      for (let k = 0; k < Math.abs(v - now); k += 1)
        await H.click(`[data-sl-num="${name}"] button[aria-label="${label}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'keys') await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
    else await H.typeNumber(v);
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `slope: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
export async function inPark(H, tag, kind, skin, { triangle = true } = {}) {
  const root = H.page.locator('.sl-root');
  H.w.check((await root.getAttribute('data-sl-goal')) === kind, `${tag}: he is in the park (${kind})`);
  H.w.check((await root.getAttribute('data-sl-skin')) === skin, `${tag}: the place is drawn as « ${skin} »`);
  H.w.check(Boolean(await H.page.$('[data-sl-host]')), `${tag}: the park's host is there`);
  H.w.check(
    Boolean(await H.page.$('.sl-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.sl-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter in the wood`,
  );
  const text = await root.innerText();
  H.w.check(!/€|euro|prix|gagn/i.test(text), `${tag}: no money in the park`);
  if (triangle) H.w.check((await count(H, '[data-sl-tri="0"]')) === 1, `${tag}: a triangle stands in the place`);
}
/** A miss: HIS answer was played in the park; nothing right is said; ANOTHER question is dealt. */
export async function missed(H, name, before, misses, hidden = []) {
  const off = await say(H);
  const s = await H.scene();
  H.w.check(s.run.ok === false, `${name}: his answer does not hold`);
  H.w.check(!/faux/i.test(off) && off.length > 20, `${name}: Zéro says what the park shows, never « faux »`);
  const line = flat((await H.state()).formula);
  for (const t of hidden)
    H.w.check(!off.includes(t) && !line.includes(t), `${name}: the right answer (${t}) is not told`);
  H.w.check((await count(H, '[data-sl-row="off"]')) >= 1, `${name}: his answer is kept, marked off`);
  await H.shot(`${name} — a wrong answer played`, { now: true });
  await rest(H);
  const after = await H.scene();
  H.w.check(
    after.miss === misses && JSON.stringify(after.nums) !== JSON.stringify(before),
    `${name}: a miss, ANOTHER question`,
  );
  H.w.check(after.frame === null && after.run === null, `${name}: the new question is not played yet`);
}
/** The questions of goal `g`, answered right until the goal changes; the first one is looked at. */
export async function through(H, tag, g, answer, hows, { words = true, before, shown, after } = {}) {
  let first = true;
  let n = 0;
  for (; n < 8; n += 1) {
    const s = await H.scene();
    if (s.goal !== g || s.done) break;
    const want = await answer();
    await setHis(H, want, hows[n % hows.length], words);
    if (first) {
      first = false;
      if (before) await H.shot(before);
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, `${tag}: his answer holds (${JSON.stringify(want)})`);
      H.w.check((await count(H, '[data-sl-row="ok"]')) >= 1, `${tag}: his answer is kept in the table`);
      await shown?.(want);
      if (after) await H.shot(after, { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(n >= 1, `${tag}: goal ${g} is played (${n} question(s))`);
}
export const goalIs = async (H, g) => {
  await H.until((k) => window.__tunable.state().scene?.goal === k, g);
  await settled(H);
};
export const oneLaunch = async (H, tag) => {
  H.w.check((await H.scene()).once === true, `${tag}: the last question is a one-launch one`);
  H.w.check((await H.state()).battery?.cells === 1, `${tag}: ONE launch for the key`);
};
