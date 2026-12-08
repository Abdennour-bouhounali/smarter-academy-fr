// The places of `fonction-lineaire` in « Le monde réglable » (kind `meter`, « La randonnée au lac »: a fountain, a
// trail, other walkers, the hut's kitchen), played BY HAND by `e2e/tunable-world.mjs`. ONE UNKNOWN PER PLACE: the
// fountain asks for the FORMULA (he fills, then writes f(x) = ax), the trail for the LINE (a point he places, the line
// from the origin through it), the walkers for the QUOTIENT (the two numbers a walker says carried into « a = ☐ ÷ ☐ »),
// the hut for the INPUT (how many ladles for a mass). The walk reads what a student reads — the rows of HIS table, the
// words of Lina, of a walker, of Inès — and computes every answer itself (what a unit adds from two rows, a pace from
// a duration and a distance); it never reads the lesson's answers. In each place a WRONG answer first (the world runs
// it, tells no right number), then the right ones; one launch at the end.
import { warmupWalk } from '../lib/tunableWarmup.mjs';
import {
  alive,
  announce,
  flat,
  held,
  once,
  read,
  rowsSeen,
  said,
  setHis,
  settled,
  tries as triesOf,
  valueAt,
  xFor,
} from '../lib/tunableMeter.mjs';

const kindIs = (H, kind) => H.until((k) => window.__tunable.state().scene?.kind === k, kind);
/** He walks: Zéro stands on his two legs in the scene, his scooter is nowhere. */
const onFoot = async (H, tag) =>
  H.w.check(
    Boolean(await H.page.$('.mt-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.mt-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter on a hike`,
  );
/** Nothing of a removed routine: his table is empty when the place opens, the formula he would write is not asked. */
const noRoutine = async (H, tag) => {
  H.w.check((await rowsSeen(H)).length === 0, `${tag}: no try before — his table is empty`);
  H.w.check(!(await H.page.$('[data-mt-num="a"]')), `${tag}: no formula to write here`);
};

/** Three different tries; here every meter starts from 0. */
async function tries(H, tag, xs, hows) {
  const t = await triesOf(H, tag, xs, hows);
  H.w.check(t[1] === 0, `${tag}: the meter starts from 0 — what it shows is proportional (${t})`);
  return t;
}

/** A linear formula has ONE number: a wrong one first (the world runs it), then the one his table gives. */
async function writeLinear(H, tag, a, slip) {
  await kindIs(H, 'write');
  await settled(H);
  const s = await H.scene();
  H.w.check(s.linear === true, `${tag}: a linear formula — one number to set`);
  H.w.check((await H.page.locator('[data-mt-num]').count()) === 1, `${tag}: ONE number box, the one in front of x`);
  await setHis(H, { a: a + slip }, [a > 9 ? 'type' : 'buttons']);
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === false, `${tag}: a formula that is not the meter's is run, and leaves it`);
  const words = flat((await H.state()).say);
  H.w.check(!words.includes(`$${a}$`) && !/\dx/.test(words), `${tag}: Zéro never says the right coefficient`);
  await H.shot(`${tag} — his formula leaves the meter`, { now: true });
  await H.idle();
  await settled(H);
}

// ───────────────────────── the fountain: THE FORMULA ─────────────────────────
async function fontaine(H) {
  H.w.check(Boolean(await H.page.$('.mt-root--fountain')), 'fontaine: he is at the fountain');
  H.w.check(Boolean(await H.page.$('[data-mt-tap]')), 'fontaine: a tap over his can');
  await onFoot(H, 'fontaine');
  const t = await tries(H, 'fontaine', [3, 6, 10], ['buttons', 'keys', 'type']);
  await writeLinear(H, 'fontaine', t[0], 5);
  H.w.check((await H.scene()).kind === 'write', 'fontaine: the same tap — he changes HIS number');
  await setHis(H, { a: t[0] }, ['type']);
  await H.shot('fontaine — the formula from his table');
  await H.pull();
  await settled(H);
  // —— one launch: another tap, in Lina's words (no volume to announce before: that routine is gone) ——
  await once(H, 'fontaine');
  H.w.check((await H.scene()).kind === 'write', 'fontaine: the one launch writes a formula — no announcement first');
  const tap = Number((await said(H)).match(/verse (\d+)\s*cL/)[1]);
  H.w.check(tap !== t[0], `fontaine: another tap (${tap} cL a second)`);
  await setHis(H, { a: tap }, ['type']);
  await H.shot('fontaine — the one-launch tap');
  await H.press('Enter');
}

// ───────────────────────── the trail: THE LINE ─────────────────────────
async function sentier(H) {
  H.w.check(Boolean(await H.page.$('.mt-root--trail')), 'sentier: he is on the trail');
  H.w.check((await H.page.locator('[data-mt-car]').count()) === 1, 'sentier: one walker on the trail — him');
  await onFoot(H, 'sentier');
  H.w.check((await read(H, '.mt-ruler__unit')).trim() === 'min', 'sentier: the trail is graduated in minutes');
  H.w.check(Boolean(await H.page.$('[data-mt-host]')), 'sentier: Lina walks with him');
  // —— the start: 0 minute, 0 metre — the origin ——
  await kindIs(H, 'price');
  await settled(H);
  await noRoutine(H, 'sentier');
  const pace = Number((await said(H)).match(/avances de (\d+)\s*m chaque minute/)[1]);
  H.w.check(pace > 0, `sentier: Lina says his pace (${pace} m a minute)`);
  const t = [pace, 0];
  H.w.check(
    (await H.page.locator('[data-mt-line] path').count()) === 0,
    'sentier: no line is given to him before he places a point',
  );
  const s0 = await H.scene();
  H.w.check(s0.draw === true && s0.nums[0] === 0, 'sentier: the first point he places is the start (0 min)');
  await setHis(H, { y: 0 }, ['type']);
  H.w.check(Boolean(await H.page.$('[data-mt-his]')), 'sentier: his point is on the graph before he walks');
  await H.shot('sentier — his point at the origin');
  await H.pull();
  await settled(H);
  // —— other points: his point, and the line from the origin through it ——
  await H.until(() => window.__tunable.state().scene?.nums?.[0] > 0);
  await settled(H);
  const minutes = async () => Number((await said(H)).match(/marche (\d+)\s*min/)[1]);
  const first = await minutes();
  await setHis(H, { y: valueAt(t, first) }, ['type']);
  H.w.check(
    (await H.page.locator('[data-mt-his] line, [data-mt-his] path').count()) >= 1,
    'sentier: the line from the origin through HIS point is drawn',
  );
  await H.shot('sentier — his point and the line through the origin');
  await H.theme();
  await H.shot('sentier — his point and the line (dark)');
  await H.theme();
  await announce(H, 'sentier', 'price', 'y', async () => valueAt(t, await minutes()), pace);
  H.w.check(
    (await H.page.locator('[data-mt-line] path').count()) === 1,
    'sentier: a right point placed — the line of his walk is drawn, through the origin',
  );
  // —— one launch: the last point ——
  await once(H, 'sentier');
  await setHis(H, { y: valueAt(t, await minutes()) }, ['type']);
  await H.shot('sentier — the one-launch point');
  await H.press('Enter');
}

// ───────────────────────── the walkers: THE QUOTIENT ─────────────────────────
/** What the walker says: a duration and a distance — the two chips of the bubble. */
const pairSaid = async (H) => {
  const m = (await said(H)).match(/en (\d+)\s*min, je parcours (\d+)\s*m/);
  return [Number(m[1]), Number(m[2])];
};
/** The quotient his line shows, as he reads it on the bar. */
const lineShows = async (H) => flat(await read(H, '[data-mt-bar]'));
/** The two holes are filled as `want` says (`in` ÷ `out`, by the chips `x` the minutes and `y` the metres). */
const holesAre = async (H, tag, want) => {
  const s = await H.scene();
  H.w.check(
    s.holes?.in === want.in && s.holes?.out === want.out,
    `${tag}: his holes ${JSON.stringify(s.holes)} — expected ${JSON.stringify(want)}`,
  );
};
const frNum = (v) => String(Math.round(v * 1e4) / 1e4).replace('.', ',');

async function marcheurs(H) {
  H.w.check(Boolean(await H.page.$('.mt-root--trail')), 'marcheurs: still on the trail');
  await onFoot(H, 'marcheurs');
  await kindIs(H, 'ratio');
  await settled(H);
  await noRoutine(H, 'marcheurs');
  H.w.check(
    (await H.page.locator('[data-mt-ask] [data-mt-chip]').count()) === 2,
    'marcheurs: the two numbers the walker says are two chips in his bubble',
  );
  H.w.check((await H.page.locator('[data-mt-hole]').count()) === 2, 'marcheurs: his line « a = ☐ ÷ ☐ » — two holes');
  const [d0, m0] = await pairSaid(H);
  H.w.check(!flat(await said(H)).includes(`$${m0 / d0}$`), 'marcheurs: the walker never says his metres a minute');
  H.w.check((await H.scene()).quotient === null, 'marcheurs: no quotient while the holes are empty');
  await H.shot('marcheurs — a walker says a duration and a distance');
  // —— a WRONG try first, by the mouse: the minutes divided by the metres ——
  const n0 = (await H.scene()).nums;
  await H.dragTo('[data-mt-chip="x"]', '[data-mt-hole="in"]');
  await holesAre(H, 'marcheurs (mouse)', { in: 'x', out: null });
  H.w.check(
    (await H.page.locator('[data-mt-ask] [data-mt-chip="x"].is-gone').count()) === 1,
    'marcheurs: a chip carried leaves its place in the bubble',
  );
  await H.dragTo('[data-mt-chip="y"]', '[data-mt-hole="out"]');
  await holesAre(H, 'marcheurs (mouse)', { in: 'x', out: 'y' });
  const inverted = d0 / m0;
  H.w.check(
    Math.abs((await H.scene()).quotient - inverted) < 1e-9 && (await lineShows(H)).includes(frNum(inverted)),
    `marcheurs: his line shows the quotient HIS holes give (${d0} ÷ ${m0} → ${frNum(inverted)}): ${await lineShows(H)}`,
  );
  await H.shot('marcheurs — the two numbers inverted, before the walk');
  await H.press('Enter');
  await held(H);
  const wrong = await H.scene();
  H.w.check(wrong.run.ok === false, 'marcheurs: a pace that is not the walker’s is walked, and falls short');
  H.w.check(
    Math.abs(wrong.run.ys[0] - (d0 * d0) / m0) < 1e-9,
    `marcheurs: the pedometer shows what HIS pace gives in ${d0} min (${wrong.run.ys[0]})`,
  );
  const words = (await H.state()).say;
  console.log(`marcheurs — the world says after the wrong try: ${words}`);
  H.w.check(
    flat(words).includes(`pas$${m0}$m`) && !flat(words).includes(`$${m0 / d0}$`),
    `marcheurs: Zéro says what HIS pace gave and the walker's distance — never the right pace (${words})`,
  );
  H.w.check((await rowsSeen(H)).length === 0, 'marcheurs: his pace writes nothing in the walker’s table');
  await H.shot('marcheurs — his pace walked: the pedometer falls short', { now: true });
  await H.theme();
  await H.shot('marcheurs — his pace walked (dark)', { now: true });
  await H.theme();
  await H.idle();
  await settled(H);
  const a1 = await H.scene();
  H.w.check(a1.miss >= 1 && JSON.stringify(a1.nums) !== JSON.stringify(n0), 'marcheurs: a miss — ANOTHER walker comes');
  await holesAre(H, 'marcheurs (another walker)', { in: null, out: null });
  // —— right by the mouse: a chip moved from one hole to the other, a chip taken out ——
  const [d1, m1] = await pairSaid(H);
  await H.dragTo('[data-mt-chip="y"]', '[data-mt-hole="out"]');
  await holesAre(H, 'marcheurs (mouse)', { in: null, out: 'y' });
  await H.dragTo('[data-mt-hole="out"]', '[data-mt-hole="in"]');
  await holesAre(H, 'marcheurs: the chip moved from one hole to the other', { in: 'y', out: null });
  await H.dragTo('[data-mt-chip="x"]', '[data-mt-hole="out"]');
  await holesAre(H, 'marcheurs (mouse)', { in: 'y', out: 'x' });
  await H.dragTo('[data-mt-hole="out"]', '[data-mt-ask]');
  await holesAre(H, 'marcheurs: a chip carried out of his line', { in: 'y', out: null });
  await H.dragTo('[data-mt-chip="x"]', '[data-mt-hole="out"]');
  H.w.check(
    (await H.scene()).quotient === m1 / d1 && (await lineShows(H)).includes(`${m1}÷${d1}=${m1 / d1}`),
    `marcheurs: ${m1} ÷ ${d1} = ${m1 / d1} on his line (${await lineShows(H)})`,
  );
  await H.shot('marcheurs — the metres divided by the minutes');
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === true, 'marcheurs: at his pace the pedometer shows the walker’s distance');
  H.w.check(
    (await H.scene()).run.ys[0] === m1 && (await rowsSeen(H)).some((r) => r[0] === d1 && r[1] === m1),
    `marcheurs: ${m1} m in ${d1} min, written in the table`,
  );
  await H.shot('marcheurs — his pace is the walker’s', { now: true });
  await H.idle();
  await settled(H);
  // —— right by the keys: → lays one way, → again the other, ⌫ empties, ← lays the metres over the minutes ——
  for (let n = 0; n < 4; n += 1) {
    if (!(await alive(H, 'ratio'))) break;
    const [d, m] = await pairSaid(H);
    await H.press('ArrowRight');
    await holesAre(H, 'marcheurs (keys →)', { in: 'x', out: 'y' });
    await H.press('ArrowRight');
    await holesAre(H, 'marcheurs (keys → again)', { in: 'y', out: 'x' });
    await H.press('Backspace');
    await holesAre(H, 'marcheurs (keys ⌫)', { in: null, out: null });
    await H.press('ArrowLeft');
    H.w.check((await H.scene()).quotient === m / d, `marcheurs (keys ←): ${m} ÷ ${d}`);
    await H.pull();
    await settled(H);
  }
  // —— one launch: the last walker ——
  await once(H, 'marcheurs');
  const [d2, m2] = await pairSaid(H);
  await H.press('ArrowLeft');
  H.w.check((await H.scene()).quotient === m2 / d2, `marcheurs: the one-launch line ${m2} ÷ ${d2}`);
  await H.shot('marcheurs — the one-launch walker');
  await H.press('Enter');
}

// ───────────────────────── the hut: THE INPUT ─────────────────────────
async function refuge(H) {
  H.w.check(Boolean(await H.page.$('.mt-root--kitchen')), 'refuge: he is in the hut’s kitchen');
  H.w.check(!(await H.page.$('[data-mt-car]')), 'refuge: nobody walks in a kitchen');
  await onFoot(H, 'refuge');
  await kindIs(H, 'reverse');
  await settled(H);
  await noRoutine(H, 'refuge');
  // Inès says the situation; the walk models it: a ladle weighs `g`, the scale starts from zero
  const words = await said(H);
  const ladle = Number(words.match(/louche pèse (\d+)\s*g/)[1]);
  H.w.check(/zéro/.test(words), 'refuge: Inès says the scale starts from zero');
  H.w.check(!/\dx/.test(flat((await H.state()).formula)), 'refuge: the formula line never writes the formula');
  const t = [ladle, 0];
  const grams = async () => Number((await said(H)).match(/(\d+)\s*g de farine/)[1]);
  await H.shot('refuge — Inès says what a ladle weighs');
  await announce(H, 'refuge', 'reverse', 'x', async () => xFor(t, await grams()), 1);
  await once(H, 'refuge');
  await setHis(H, { x: xFor(t, await grams()) }, ['type']);
  await H.shot('refuge — the one-launch recipe');
  await H.press('Enter');
}

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/3e\/organisation_gestion_donnees_fonctions\//,
      questions: 6,
    }),
    fontaine,
    sentier,
    marcheurs,
    refuge,
  },
};
