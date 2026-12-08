// The places of `histogramme` in « Le monde réglable » (kind `bands`, « La fête du collège »: the throwing lawn, the
// sack race, the board of results), played BY HAND by `e2e/tunable-world.mjs`. The walk reads what a student reads —
// the length written on the ball, the bounds under the lawn, the height of each pile, the values of the sheet — and
// computes every answer itself; it never reads the lesson's answers. In each place a WRONG answer first (the stand
// plays it, tells no right number, deals another question), then the right ones through the student's ways: the band
// buttons, ← →, digits typed, ↑ ↓, the − + buttons; one launch at the end.
import { flat, launch, rest, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

const once = async (H) => {
  await H.until(() => window.__tunable.state().scene?.once === true);
  await settled(H);
};
const kindIs = (H, kind) => H.until((k) => window.__tunable.state().scene?.kind === k, kind);
const say = async (H) => flat((await H.state()).say);
const count = (H, sel) => H.page.locator(sel).count();
const bar = (H) => H.page.locator('[data-bd-bar]').innerText();
const sum = (s) => s.reduce((t, v) => t + v, 0);

/** The piles a student sees, from left to right: their class and their height. */
const piles = (H) =>
  H.page.evaluate(() =>
    [...document.querySelectorAll('[data-bd-pile]')]
      .sort((a, b) => Number(a.dataset.bdPile) - Number(b.dataset.bdPile))
      .map((p) => ({ lo: Number(p.dataset.bdLo), hi: Number(p.dataset.bdHi), height: Number(p.dataset.bdHeight) })),
  );
/** The length written on the ball, in tenths. */
const ballOf = (H) => H.page.evaluate(() => Number(document.querySelector('[data-bd-ball]')?.dataset.bdV));
/** The values of the sheet, in tenths, in the order they are written. */
const sheet = (H) =>
  H.page.evaluate(() =>
    [...document.querySelectorAll('[data-bd-sheet] [data-bd-value]')].map((t) => Number(t.dataset.bdValue)),
  );
/** The class of a value, from the bounds written under the lawn: the left bound is in, the right one is not. */
const bandOf = (P, v) => P.findIndex((p) => v >= 10 * p.lo && v < 10 * p.hi);
const heightsOf = (P, values) => P.map((p) => values.filter((v) => v >= 10 * p.lo && v < 10 * p.hi).length);

async function focus(H, name) {
  for (let k = 0; k < 6; k += 1) {
    if ((await H.scene()).handle === name) return;
    await H.press('ArrowRight');
  }
}
/** Sets his number handles to `want` (in this order), each by one of the student's ways. */
async function setHis(H, want, hows) {
  for (const [i, [name, v]] of Object.entries(want).entries()) {
    const now = (await H.scene()).his[name];
    if (v === now) continue;
    const how = hows[i % hows.length];
    if (how === 'buttons') {
      const label = v > now ? 'plus' : 'moins';
      for (let n = 0; n < Math.abs(v - now); n += 1)
        await H.click(`[data-bd-num="${name}"] button[aria-label="${label}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'keys') await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
    else await H.typeNumber(v);
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `bands: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
/** His band: a button of the bar, or ← → along the lawn. */
async function band(H, k, how) {
  if (how === 'click') await H.click(`[data-bd-pick="${k}"]`);
  else {
    const now = (await H.scene()).his.k;
    await H.press(k > now ? 'ArrowRight' : 'ArrowLeft', Math.abs(k - now));
  }
  H.w.check((await H.scene()).his.k === k, `lancer: his band (${k}) by ${how}`);
}
async function inStand(H, tag, classes) {
  H.w.check(Boolean(await H.page.$('.bd-root')), `${tag}: he is at the stand`);
  H.w.check(Boolean(await H.page.$('[data-bd-host]')), `${tag}: the stand's host is there`);
  H.w.check(
    Boolean(await H.page.$('.bd-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.bd-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter at the fair`,
  );
  const P = await piles(H);
  H.w.check(P.length === classes, `${tag}: ${classes} classes on the lawn (${P.length})`);
  H.w.check(
    P.every((p, k) => p.hi - p.lo === P[0].hi - P[0].lo && (k === 0 || p.lo === P[k - 1].hi)),
    `${tag}: classes of the same width that follow one another (${P.map((p) => `${p.lo}-${p.hi}`)})`,
  );
  const text = await H.page.locator('.bd-root').innerText();
  H.w.check(!/€|euro|prix/i.test(text), `${tag}: no money at the stand`);
}
/** A miss: HIS answer was played on the bars; nothing right is said; ANOTHER question is dealt. */
async function missed(H, name, before, misses) {
  const off = await say(H);
  const s = await H.scene();
  H.w.check(s.run.ok === false, `${name}: his announcement does not hold`);
  H.w.check(!/faux/i.test(off) && off.length > 20, `${name}: Zéro says what the bars show, never « faux »`);
  H.w.check((await count(H, '[data-bd-row="off"]')) >= 1, `${name}: his answer is kept, marked off`);
  await H.shot(`${name} — a wrong announcement played`, { now: true });
  await rest(H);
  const after = await H.scene();
  H.w.check(
    after.miss === misses && JSON.stringify(after.nums) !== JSON.stringify(before),
    `${name}: a miss, ANOTHER question`,
  );
  H.w.check(after.frame === null && after.run === null, `${name}: the new question is not played yet`);
}

// ───────────────────────── the lawn: throws sorted, then the histogram read ─────────────────────────
async function lancer(H) {
  await inStand(H, 'lancer', 5);
  H.w.check(/Ta bande/.test(await bar(H)), 'lancer: the bar asks for his band');
  H.w.check(
    !/effectif|histogramme/i.test(`${await bar(H)} ${(await H.state()).formula} ${(await H.state()).say}`),
    'lancer: no new word before the throws are sorted',
  );
  // —— no band yet: nothing is thrown ——
  await H.press('Enter');
  await H.idle();
  H.w.check(
    (await H.scene()).tries === 0 && /Choisisd’abord/.test(await say(H)),
    'lancer: without his band, nothing is thrown',
  );
  // —— a WRONG band first: the one on the left of the throw's ——
  const before = (await H.scene()).nums;
  const P0 = await piles(H);
  const v0 = await ballOf(H);
  const k0 = bandOf(P0, v0);
  H.w.check(k0 >= 0, `lancer: the ball shows its length (${v0 / 10} m)`);
  await band(H, k0 > 0 ? k0 - 1 : k0 + 1, 'click');
  await H.shot('lancer — a throw, the band on its left chosen');
  await launch(H);
  H.w.check(
    (await H.page.locator('[data-bd-ball]').getAttribute('data-bd-ball')) === 'landed',
    'lancer: the ball lands on the lawn',
  );
  H.w.check((await piles(H))[k0].height === P0[k0].height + 1, 'lancer: its cell goes on the pile where it LANDS');
  H.w.check(/netombepasdanstabande/.test(await say(H)), 'lancer: the throw does not land in his band');
  await missed(H, 'lancer', before, 1);
  let shown = false;
  let bound = false;
  let thrown = 1;
  for (let n = 0; n < 12; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'sort') break;
    const P = await piles(H);
    const v = await ballOf(H);
    const k = bandOf(P, v);
    if (P.some((p) => v === 10 * p.lo)) bound = true;
    H.w.check(sum(P.map((p) => p.height)) === thrown, `lancer: ${thrown} cell(s) on the piles before this throw`);
    await band(H, k, n % 2 ? 'keys' : 'click');
    thrown += 1;
    if (!shown) {
      shown = true;
      await H.shot('lancer — his band chosen for the throw');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'lancer: the throw lands in his band');
      H.w.check((await piles(H))[k].height === P[k].height + 1, 'lancer: a cell more on the pile of his band');
      H.w.check(/tombedanstabande/.test(await say(H)), 'lancer: Zéro says where it landed');
      H.w.check((await count(H, '[data-bd-row="ok"]')) >= 1, 'lancer: his answer is kept in the table');
      await H.shot('lancer — the throw landed, a cell on its pile', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(bound, 'lancer: a throw that falls exactly on a bound is met');
  H.w.check(thrown >= 5, `lancer: several throws sorted (${thrown})`);
  // —— the piles are an histogram: the count of a class ——
  await kindIs(H, 'read');
  await settled(H);
  H.w.check(/Effectif/.test(await bar(H)), 'lancer: the bar now asks for a count');
  H.w.check(/histogramme/.test(await say(H)), 'lancer: the piles are named an histogram');
  const b1 = (await H.scene()).nums;
  const P1 = await piles(H);
  const h1 = P1[b1[1]].height;
  const beside = P1[b1[1] + 1 < P1.length ? b1[1] + 1 : b1[1] - 1].height;
  const wrong = beside !== h1 ? beside : h1 + 1;
  await setHis(H, { n: wrong }, ['type']);
  await H.shot('lancer — the bar beside read');
  await launch(H);
  H.w.check(
    (await count(H, '[data-bd-cell="ticked"]')) === Math.min(wrong, h1),
    `lancer: HIS number of cells is ticked on the bar (${Math.min(wrong, h1)})`,
  );
  H.w.check(!(await say(H)).includes(`monteà$${h1}$`), 'lancer: no count is told after a miss');
  await missed(H, 'lancer (read)', b1, 2);
  shown = false;
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'read' || s.once) break;
    const h = (await piles(H))[s.nums[1]].height;
    await setHis(H, { n: h }, n % 3 === 0 ? ['type'] : n % 3 === 1 ? ['buttons'] : ['keys']);
    if (!shown) {
      shown = true;
      await H.shot('lancer — the count of a class announced');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'lancer: his count is the height of the bar');
      H.w.check((await say(H)).includes(`monteà$${h}$`), 'lancer: the height of the bar is said');
      await H.shot('lancer — the cells of the class ticked', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— all the throws ——
  await kindIs(H, 'group');
  await settled(H);
  const all = sum((await piles(H)).map((p) => p.height));
  await setHis(H, { n: all }, ['type']);
  await H.shot('lancer — the total count announced');
  await launch(H);
  H.w.check((await H.scene()).run.ok === true, 'lancer: the total is the sum of the heights');
  H.w.check((await say(H)).includes(`=${all}$`) && /entout/.test(await say(H)), 'lancer: the sum is written');
  await rest(H);
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'lancer: ONE launch for the key');
  const last = await H.scene();
  await setHis(H, { n: (await piles(H))[last.nums[1]].height }, ['type']);
  await H.shot('lancer — the one-launch reading');
  await H.press('Enter');
}

// ───────────────────────── the race: a sheet of times, the bars he raises ─────────────────────────
async function course(H) {
  await inStand(H, 'course', 4);
  H.w.check((await count(H, '[data-bd-his]')) === 4, 'course: four bars to raise');
  H.w.check((await count(H, '[data-bd-bar] [data-bd-num]')) === 4, 'course: one number per class');
  // —— a WRONG histogram first: a time on a bound put in the class on its left ——
  const before = (await H.scene()).nums;
  const P = await piles(H);
  const v0 = await sheet(H);
  H.w.check(v0.length >= 6, `course: the sheet shows its times (${v0.length})`);
  H.w.check(String(v0) !== String([...v0].sort((a, b) => a - b)), 'course: the times are not written in order');
  H.w.check(
    v0.some((v) => P.some((p, k) => k > 0 && v === 10 * p.lo)),
    'course: a time falls exactly on a bound',
  );
  const right0 = heightsOf(P, v0);
  const slip = P.map((p, k) => v0.filter((v) => (k === 0 ? v >= 10 * p.lo : v > 10 * p.lo) && v <= 10 * p.hi).length);
  H.w.check(String(slip) !== String(right0), `course: the slip gives other heights (${slip} / ${right0})`);
  await setHis(H, Object.fromEntries(slip.map((h, k) => [`b${k}`, h])), ['type', 'buttons', 'keys']);
  H.w.check(
    String(
      await H.page.evaluate(() =>
        [...document.querySelectorAll('[data-bd-his]')].map((b) => Number(b.dataset.bdHeight)),
      ),
    ) === String(slip),
    'course: his bars stand at his heights',
  );
  await H.shot('course — the bounds counted in the class on their left');
  await launch(H);
  H.w.check((await count(H, '[data-bd-his].is-flag')) === 1, 'course: ONE of his bars is shown, the first that is off');
  const off = slip.findIndex((h, k) => h !== right0[k]);
  const stopped = slip.map((h, k) => (k < off ? right0[k] : k > off ? 0 : slip[k] > right0[k] ? h - 1 : h));
  const played = (await piles(H)).map((p) => p.height);
  H.w.check(
    String(played) === String(stopped),
    `course: the count stops at his first bar that is off (${played} / ${stopped})`,
  );
  H.w.check(String(played) !== String(right0), 'course: a wrong announcement never shows the right heights');
  H.w.check(
    (await count(H, '[data-bd-gap]')) === 1,
    'course: the cell that is missing or left over is drawn on his bar',
  );
  H.w.check(/tabarreestplus/.test(await say(H)), 'course: Zéro says how his bar stands against the pile');
  await missed(H, 'course', before, 1);
  let shown = false;
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'build' || s.once) break;
    const h = heightsOf(await piles(H), await sheet(H));
    await setHis(H, Object.fromEntries(h.map((x, k) => [`b${k}`, x])), n % 2 ? ['keys', 'type'] : ['type', 'buttons']);
    if (!shown) {
      shown = true;
      await H.theme();
      await H.shot('course — his four bars raised (dark)');
      await H.theme();
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'course: every bar is its pile');
      H.w.check(String((await piles(H)).map((p) => p.height)) === String(h), `course: the piles are ${h}`);
      H.w.check(
        (await count(H, '[data-bd-value].is-done')) === (await sheet(H)).length,
        'course: every time of the sheet fell in a class',
      );
      H.w.check(/tonhistogrammereprésentelasérie/.test(await say(H)), 'course: his histogram holds');
      await H.shot('course — the times fallen under his bars', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'course: ONE launch for the key');
  const h = heightsOf(await piles(H), await sheet(H));
  await setHis(H, Object.fromEntries(h.map((x, k) => [`b${k}`, x])), ['type']);
  await H.shot('course — the one-launch sheet');
  await H.press('Enter');
}

// ───────────────────────── the board: a group of throws, then its frequency ─────────────────────────
async function resultats(H) {
  await inStand(H, 'résultats', 5);
  const part = (P, s) => sum(P.slice(s.nums[1], s.nums[2] + 1).map((p) => p.height));
  // —— a WRONG count first: the class that opens the group is forgotten ——
  const s0 = await H.scene();
  const P0 = await piles(H);
  const have0 = part(P0, s0);
  const wrong = have0 - P0[s0.nums[1]].height;
  await setHis(H, { n: wrong }, ['type']);
  await H.shot('résultats — the first class of the group forgotten');
  await launch(H);
  H.w.check((await count(H, '[data-bd-cell="ticked"]')) === wrong, `résultats: HIS ${wrong} cells are ticked`);
  H.w.check(
    (await count(H, '[data-bd-pile].is-dim')) === P0.length - (s0.nums[2] - s0.nums[1] + 1),
    'résultats: the bars outside the group are dimmed',
  );
  H.w.check(/ilenrestedanscegroupe/.test(await say(H)), 'résultats: cells of the group are left');
  H.w.check(!(await say(H)).includes(`${have0}$`), 'résultats: no count is told after a miss');
  await missed(H, 'résultats', s0.nums, 1);
  let shown = false;
  const groups = new Set();
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'group') break;
    const P = await piles(H);
    groups.add(s.nums[1] === 0 ? 'less' : s.nums[2] === P.length - 1 ? 'least' : 'between');
    await setHis(H, { n: part(P, s) }, n % 2 ? ['keys'] : ['type']);
    if (!shown) {
      shown = true;
      await H.shot('résultats — the count of a group announced');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'résultats: his count is the sum of the bars of the group');
      H.w.check((await say(H)).includes(`=${part(P, s)}$`), 'résultats: the addition is written');
      await H.shot('résultats — the bars of the group ticked', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(groups.size >= 2, `résultats: several kinds of groups (${[...groups]})`);
  // —— the frequency: the count taken for the percentage first ——
  await kindIs(H, 'share');
  await settled(H);
  H.w.check((await count(H, '[data-bd-bar] [data-bd-num]')) === 2, 'résultats: two numbers to set');
  H.w.check(/Fréquence/.test(await bar(H)), 'résultats: the bar asks for the frequency');
  const s1 = await H.scene();
  const have1 = part(await piles(H), s1);
  await setHis(H, { n: have1, p: have1 }, ['type', 'type']);
  await H.shot('résultats — the count written as the percentage');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'share', 'résultats: only his percentage is off');
  H.w.check(/Toneffectiftient/.test(await say(H)), 'résultats: his count is acknowledged');
  await missed(H, 'résultats (share)', s1.nums, 2);
  shown = false;
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'share' || s.once) break;
    const P = await piles(H);
    const have = part(P, s);
    const p = (100 * have) / sum(P.map((q) => q.height));
    H.w.check(Number.isInteger(p), `résultats: the frequency is a whole percentage (${p})`);
    await setHis(H, { n: have, p }, n % 2 ? ['keys', 'type'] : ['buttons', 'type']);
    if (!shown) {
      shown = true;
      await H.shot('résultats — a count and its frequency announced');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'résultats: his frequency holds');
      H.w.check((await say(H)).includes(`soit$${p}\\,\\%$`), 'résultats: the frequency is said in percent');
      await H.shot('résultats — the group against the total', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'résultats: ONE launch for the key');
  const s = await H.scene();
  const P = await piles(H);
  await setHis(H, { n: part(P, s), p: (100 * part(P, s)) / sum(P.map((q) => q.height)) }, ['type', 'type']);
  await H.theme();
  await H.shot('résultats — the one-launch group (dark)');
  await H.theme();
  await H.press('Enter');
}

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/(5e|4e)\/donnees_probabilites\/statistiques-(5e|4e)$/,
      questions: 6,
    }),
    'lancer-de-balle': lancer,
    'course-en-sac': course,
    'tableau-des-resultats': resultats,
  },
};
