// The places of `oppose-d-une-expression` in « Le monde réglable » (kind `nursery`), played BY HAND by
// `e2e/tunable-world.mjs`. The walk reads what a student reads — the slip (what comes in, what goes out, how many
// times), the bench as it is drawn, the card of the bench at the start where there is one — and computes every answer
// itself; it never reads the lesson's answers. A MOVEMENT (the greenhouse) is made on the bench: the mistake is played
// first, then « − sortir » / « + entrer » or ↑ ↓, one tray or pot at a time; the slips in double are cancelled by a
// slip he WRITES (a sign tapped or keyed, a number typed), carried out on the bench at the launch. In each place a
// WRONG answer first (no right number is said, another question is dealt), then the right ones; one launch at the end.
import { flat, launch, rest, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

const once = async (H) => {
  await H.until(() => window.__tunable.state().scene?.once === true);
  await settled(H);
};
const say = async (H) => flat((await H.state()).say);
const count = (H, sel) => H.page.locator(sel).count();
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
/** c1·x + c0 in TeX as the formula line writes it, by hand. */
const lin = (c1, c0) => `${c1 === 1 ? '' : c1 === -1 ? '-' : c1}x ${c0 < 0 ? '-' : '+'} ${Math.abs(c0)}`;

async function focus(H, name) {
  for (let k = 0; k < 5; k += 1) {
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
        await H.click(`[data-ns-num="${name}"] button[aria-label="${label}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'type') await H.typeNumber(v);
    else await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `nursery: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
/** A movement [trays, pots], signed, made on the bench: by its buttons or by ↑ ↓. */
async function move(H, [dx, d1], hows = ['buttons', 'keys']) {
  await setHis(H, { mx: dx, m1: d1 }, hows);
}
/** What a student reads: the slip (a, b, applied m times) and the bench of the question (p, q) — on its card where
 *  there is one, else counted on the bench itself (a movement: once the mistake has been played). */
async function seen(H) {
  await settled(H);
  const slip = H.page.locator('[data-ns-slip]');
  const stock = H.page.locator('[data-ns-stock]');
  const num = async (el, name) => Number(await el.getAttribute(name));
  const card = (await stock.count()) > 0;
  const [p, q] = card ? [await num(stock, 'data-ns-p'), await num(stock, 'data-ns-q')] : await bench(H);
  const t = { a: await num(slip, 'data-ns-a'), b: await num(slip, 'data-ns-b'), m: await num(slip, 'data-ns-m'), p, q };
  // the slip's own lines say the same as its numbers
  const words = (await slip.innerText()).replace(/[\s\u00a0\u202f]+/g, ' ');
  H.w.check(
    words.includes(`${t.a < 0 ? '−' : '+'} ${Math.abs(t.a)} barquette`) &&
      words.includes(`${t.b < 0 ? '−' : '+'} ${Math.abs(t.b)} pot`),
    `nursery: the slip reads ${t.a} trays, ${t.b} pots (${words})`,
  );
  return { ...t, card, target: [t.p + t.m * t.a, t.q + t.m * t.b], cancel: [t.m * t.a, t.m * t.b] };
}
/** The bench, as it is drawn: the trays and pots that stand on it (under 0: what is missing). */
async function bench(H) {
  const el = H.page.locator('[data-ns-bench]');
  return [Number(await el.getAttribute('data-ns-trays')), Number(await el.getAttribute('data-ns-pots'))];
}
/** A miss: the bench is not the one that was wanted (`right`); nothing right was said; ANOTHER question is dealt. */
async function missed(H, name, right, before) {
  const off = await say(H);
  const s = await H.scene();
  H.w.check(s.run.ok === false, `${name}: his answer is played and does not hold`);
  H.w.check(!same(await bench(H), right), `${name}: the bench is NOT the one that was wanted`);
  H.w.check(!/faux/i.test(off), `${name}: never « faux »`);
  H.w.check((await count(H, '[data-ns-row="off"]')) >= 1, `${name}: his answer is kept, marked not equal`);
  await H.shot(`${name} — a wrong answer played`, { now: true });
  await rest(H);
  const after = await H.scene();
  H.w.check(
    after.miss === 1 && JSON.stringify(after.nums) !== JSON.stringify(before),
    `${name}: a miss, ANOTHER question`,
  );
}
/** The marks of a mistake on the bench: the places left empty (dashed) and what came in (ringed). */
async function marks(H) {
  const el = H.page.locator('[data-ns-bench]');
  return {
    before: await el.getAttribute('data-ns-marks'),
    ghosts: await count(H, '[data-ns-bench] .ns-missing'),
    extras: await count(H, '[data-ns-bench] .ns-extra'),
  };
}

// ───────────────────────── the greenhouse ─────────────────────────
async function serre(H) {
  H.w.check(
    Boolean(await H.page.$('.ns-root [data-tw-zero="post"][data-tw-mount="foot"]')),
    'serre: Zéro is in the greenhouse on foot — no scooter',
  );
  H.w.check(
    (await H.page.locator('[data-ns-table]').innerText()).includes('s’écriront ici'),
    'serre: his table is empty',
  );
  // —— the mistake is played first: the bench of before, then the slip ——
  const first = await H.scene();
  H.w.check(Array.isArray(first.before), 'serre: the question opens on the bench of before the mistake');
  const t0 = await seen(H);
  H.w.check(same(first.before, t0.target), `serre: the slip was done on the bench of before (${first.before})`);
  H.w.check(same(await bench(H), [t0.p, t0.q]), `serre: the bench holds ${t0.p} trays and ${t0.q} pots`);
  H.w.check(!t0.card, 'serre: no card of the bench at the start — the bench itself tells it');
  H.w.check((await count(H, '[data-ns-pick]')) === 0, 'serre: no « entrent / sortent » to choose');
  H.w.check(
    (await count(H, '[data-ns-num="mx"] button')) === 2 && (await count(H, '[data-ns-num="m1"] button')) === 2,
    'serre: two gestures for each sort — one goes out, one comes in',
  );
  // —— what the mistake did is marked on the bench: what went out is dashed, what came in is ringed ——
  const m0 = await marks(H);
  const out = Math.max(0, -t0.a) + Math.max(0, -t0.b);
  const came = Math.max(0, t0.a) + Math.max(0, t0.b);
  H.w.check(m0.before === t0.target.join(','), `serre: the bench keeps the marks of the mistake (${m0.before})`);
  H.w.check(m0.ghosts === out && m0.extras === came, `serre: ${out} places left empty, ${came} things came in`);
  H.w.check(
    (await count(H, '.ns-tray')) === Math.max(t0.p, t0.target[0]) &&
      (await count(H, '.ns-pot')) === Math.max(t0.q, t0.target[1]),
    'serre: each tray and each pot is drawn, the places left empty too',
  );
  await H.shot('serre — the mistake has been played');
  // —— the bench cannot give what it does not hold ——
  await focus(H, 'mx');
  await H.press('ArrowDown', t0.p + 2);
  H.w.check((await H.scene()).his.mx === -t0.p, 'serre: no more tray goes out than the bench holds');
  H.w.check((await bench(H))[0] === 0, 'serre: every press moved ONE tray, at once');
  await H.press('ArrowUp', t0.p);
  H.w.check(same(await bench(H), [t0.p, t0.q]), 'serre: the trays are back');
  // —— a « + entrer » that is HELD repeats, and stops when he lets go (owner, 2026-12-05) ——
  await H.page.locator('[data-ns-num="m1"] button[aria-label="plus"]').hover();
  await H.page.mouse.down();
  await H.page.waitForTimeout(1300);
  await H.page.mouse.up();
  await H.page.waitForTimeout(150);
  const heldPots = (await H.scene()).his.m1;
  H.w.check(heldPots >= 4, `serre: « + entrer » held brings pots one after the other (${heldPots})`);
  await H.page.waitForTimeout(400);
  H.w.check((await H.scene()).his.m1 === heldPots, 'serre: let go, nothing more comes in');
  await focus(H, 'm1');
  await H.press('ArrowDown', heldPots);
  H.w.check(same(await bench(H), [t0.p, t0.q]), 'serre: the pots are back');
  // —— a WRONG movement first: only the first term changes its sign ——
  const before = (await H.scene()).nums;
  await move(H, [-t0.a, t0.b]);
  H.w.check(same(await bench(H), [t0.p - t0.a, t0.q + t0.b]), 'serre: HIS movement is on the bench at once');
  await H.shot('serre — a movement made, before the launch');
  await launch(H);
  H.w.check(same(await bench(H), [t0.p - t0.a, t0.q + t0.b]), 'serre: the check leaves the bench as HE put it');
  await missed(H, 'serre', t0.target, before);
  let dark = false;
  for (let n = 0; n < 10; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'undo' || s.once) break;
    const t = await seen(H);
    await move(H, t.cancel, n % 2 ? ['keys', 'buttons'] : ['buttons', 'keys']);
    if (!dark) {
      dark = true;
      const m = await marks(H);
      H.w.check(m.ghosts === 0 && m.extras === 0, 'serre: every place is filled again, nothing is ringed any more');
      await H.theme();
      await H.shot('serre — the opposite movement (dark)');
      await H.theme();
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'serre: the opposite movement holds');
      H.w.check(same(await bench(H), t.target), 'serre: the bench is as before the mistake');
      H.w.check(/Chaquetermeachangédesigne/.test(await say(H)), 'serre: what he did is said');
      H.w.check((await count(H, '[data-ns-row="ok"]')) === 1, 'serre: the equality is kept in his table');
      await H.shot('serre — the bench is as before the mistake', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'serre: ONE launch for the key');
  const t = await seen(H);
  H.w.check((await marks(H)).before === null, 'serre: the last slip leaves no mark on the bench');
  await move(H, t.cancel, ['keys']);
  await H.shot('serre — the one-launch slip');
  await H.press('Enter');
}

// ───────────────────────── the bench ─────────────────────────
async function etabli(H) {
  const t0 = await seen(H);
  H.w.check(t0.m === -1, 'etabli: the first slip is cancelled');
  // —— a WRONG bench first: the pots of the bracket forgotten ——
  const before = (await H.scene()).nums;
  await setHis(H, { cx: t0.target[0], c1: t0.q }, ['type', 'buttons']);
  await launch(H);
  H.w.check(
    same(await bench(H), [t0.p, t0.q + t0.b]),
    'etabli: the bench was laid as HE announced, then the slip redone',
  );
  await missed(H, 'etabli', [t0.p, t0.q], before);
  const met = new Set();
  for (let n = 0; n < 12; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'after' || s.once) break;
    const t = await seen(H);
    met.add(t.m);
    await setHis(H, { cx: t.target[0], c1: t.target[1] }, n % 2 ? ['keys', 'type'] : ['type', 'buttons']);
    if (t.m === 1) {
      await H.shot('etabli — the slip done once more (a plus)');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'etabli: after a plus, no sign changes');
      H.w.check(/Unplusdevantlaparenthèsenechangeaucunsigne/.test(await say(H)), 'etabli: the plus is said');
      await rest(H);
    } else if (!met.has('shot')) {
      met.add('shot');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'etabli: the announced bench holds');
      H.w.check(same(await bench(H), [t.p, t.q]), 'etabli: the slip done again, the bench is as at the start');
      await H.shot('etabli — the check finds the bench of the start', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(met.has(1) && met.has(-1), 'etabli: a slip cancelled AND a slip done again were met');
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'etabli: ONE launch for the key');
  const t = await seen(H);
  await setHis(H, { cx: t.target[0], c1: t.target[1] }, ['type']);
  await H.shot('etabli — the one-launch bench');
  await H.press('Enter');
}

// ───────────────────────── the slips made several times: the cancelling slip is WRITTEN ─────────────────────────
/** His slip as the scene shows it: each line's sign (1, −1 or nothing) and number. */
async function written(H) {
  const { his } = await H.scene();
  return [his.sx, his.nx, his.s1, his.n1];
}
/** Writes the slip [trays, pots] (signed) on the blank slip: by HAND (the sign tapped until it says what he wants,
 *  the number field tapped, then typed) or by KEYS (← → to the sign, − or ↓ / ↑ for it, the digits typed at once:
 *  a digit on a sign goes to the number of its line, so « − 6 » is typed as it is read). */
async function writeSlip(H, [dx, d1], how) {
  for (const [i, [sign, num, v]] of [
    ['sx', 'nx', dx],
    ['s1', 'n1', d1],
  ].entries()) {
    const s = v < 0 ? -1 : 1;
    if (how === 'hand') {
      for (let k = 0; k < 3 && (await H.scene()).his[sign] !== s; k += 1) await H.click(`[data-ns-sign="${sign}"]`);
      await H.click(`[data-ns-num="${num}"] b`);
      H.w.check((await H.scene()).handle === num, `fiches: a tap on the number of a line puts it in focus (${num})`);
      await H.typeNumber(Math.abs(v));
    } else {
      await focus(H, sign);
      // the minus key, or the arrows, on the sign
      if (s < 0) await H.press(i === 0 ? '-' : 'ArrowDown');
      else await H.press('ArrowUp');
      if ((await H.scene()).his[num] !== null) {
        await H.press('ArrowRight');
        await H.typeNumber(Math.abs(v));
      } else for (const d of String(Math.abs(v))) await H.press(d);
    }
  }
  const got = await written(H);
  H.w.check(
    got[0] === (dx < 0 ? -1 : 1) && got[1] === Math.abs(dx) && got[2] === (d1 < 0 ? -1 : 1) && got[3] === Math.abs(d1),
    `fiches: his slip is written ${dx}, ${d1} by ${how} (${got})`,
  );
}
async function fiches(H) {
  const t0 = await seen(H);
  H.w.check(t0.m <= -2, `fiches: the slip was made ${-t0.m} times`);
  H.w.check(
    (await H.page.locator('[data-ns-slip]').innerText()).includes(`faite ${-t0.m} fois`),
    'fiches: the slip says how many times',
  );
  H.w.check(!t0.card && (await marks(H)).before === null, 'fiches: no card, no mark — he reads the slip');
  // —— ONE unknown here: the slip is WRITTEN — no mover, no bar; a blank slip with two signs and two numbers ——
  H.w.check(
    (await count(H, '.ns-move')) === 0 && (await count(H, '[data-ns-bar]')) === 0,
    'fiches: no « − sortir / + entrer » mover on the bench, no bar',
  );
  H.w.check(
    (await count(H, '[data-ns-write] [data-ns-sign]')) === 2 && (await count(H, '[data-ns-write] [data-ns-num]')) === 2,
    'fiches: a blank slip, a sign and a number on each of its two lines',
  );
  const head = flat(await H.page.locator('[data-ns-write]').innerText());
  H.w.check(head.includes(`annuleles${-t0.m}fiches`), `fiches: the blank slip says how many it cancels (${head})`);
  H.w.check(JSON.stringify(await written(H)) === '[null,null,null,null]', 'fiches: nothing is written at first');
  // —— a slip not written to its end is not launched, and costs nothing ——
  const cells = (await H.state()).battery?.cells;
  await H.press('Enter');
  await H.page.waitForTimeout(300);
  H.w.check(
    (await H.scene()).tries === 0 && (await H.state()).battery?.cells === cells,
    'fiches: an empty slip is not launched',
  );
  H.w.check(/Écrisd’abordtafiche/.test(await say(H)), 'fiches: Zéro asks for the slip, with no number');
  // —— a WRONG slip first: the signs of ONE slip changed, not multiplied by the factor ——
  const before = (await H.scene()).nums;
  const one = [-t0.a, -t0.b];
  await writeSlip(H, one, 'hand');
  H.w.check(same(await bench(H), [t0.p, t0.q]), 'fiches: nothing moves on the bench while he writes');
  await H.shot('fiches — his slip written (the signs of one slip)');
  await launch(H);
  const mine = [t0.p + one[0], t0.q + one[1]];
  H.w.check(same(await bench(H), mine), `fiches: the bench is what HIS slip leaves (${mine})`);
  const off = await say(H);
  const verb = (n) => (n < 0 ? 'sortir' : 'entrer');
  H.w.check(
    off.startsWith('Tafiche') &&
      off.includes(`fait${verb(one[0])}${Math.abs(one[0])}barquette`) &&
      off.includes(`fait${verb(one[1])}${Math.abs(one[1])}pot`),
    `fiches: the miss says what HIS slip did (${off})`,
  );
  H.w.check(
    !off.includes(`${verb(t0.cancel[0])}${Math.abs(t0.cancel[0])}barquette`) &&
      !off.includes(`${verb(t0.cancel[1])}${Math.abs(t0.cancel[1])}pot`),
    'fiches: the miss never says the right slip',
  );
  const tex = (await H.state()).formula ?? '';
  H.w.check(
    tex.includes(`\\neq ${lin(...one)}`) && !tex.includes(lin(...t0.cancel)),
    `fiches: the formula line keeps HIS slip, never the right one (${tex})`,
  );
  await missed(H, 'fiches', t0.target, before);
  let shown = false;
  for (let n = 0; n < 10; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'times' || s.once) break;
    const t = await seen(H);
    await writeSlip(H, t.cancel, n % 2 ? 'hand' : 'keys');
    if (!shown) {
      shown = true;
      await H.shot('fiches — the slip that cancels them all, written');
      await H.theme();
      await H.shot('fiches — the slip that cancels them all, written (dark)');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'fiches: the factor multiplied each term');
      H.w.check(same(await bench(H), t.target), 'fiches: HIS slip carried out, the bench is as before the mistakes');
      H.w.check(/amultipliéchaqueterme,signecompris/.test(await say(H)), 'fiches: what he did is said');
      await H.shot('fiches — the bench after his slip (dark)', { now: true });
      await H.theme();
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'fiches: ONE launch for the key');
  const t = await seen(H);
  await writeSlip(H, t.cancel, 'keys');
  await H.shot('fiches — the one-launch slip');
  await H.press('Enter');
}

export default {
  keptWorld: { word: 'dalles', id: 'slab-yard' },
  places: {
    echauffement: warmupWalk({ link: /^\/courses\/college\/(5e|4e|3e)\/nombres_calculs\//, questions: 6 }),
    serre,
    etabli,
    fiches,
  },
};
