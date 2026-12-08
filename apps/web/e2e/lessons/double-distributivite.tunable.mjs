// The places of `double-distributivite` in « Le monde réglable » (kind `plot`), played BY HAND by
// `e2e/tunable-world.mjs`. The walk reads what a student reads — the lengths of the plot on the plan, the signboard's
// claim — and computes every answer itself; it never reads the lesson's answers. In each place a WRONG answer first
// (the tape measures x, the squares are counted against HIS number, the expansion is not said, another question is
// dealt), then the right ones through the student's ways: digits typed, ↑ ↓, the − + buttons, the sign buttons; one
// launch at the end.
import { flat, launch, rest, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

const once = async (H) => {
  await H.until(() => window.__tunable.state().scene?.once === true);
  await settled(H);
};
const kindIs = (H, kind) => H.until((k) => window.__tunable.state().scene?.kind === k, kind);
const say = async (H) => flat((await H.state()).say);
const count = (H, sel) => H.page.locator(sel).count();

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
        await H.click(`[data-pl-num="${name}"] button[aria-label="${label}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'type') await H.typeNumber(v);
    else await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `plot: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
/** The sign of a term: by its button, or ↑ (plus) / ↓ (minus) from the keyboard. */
async function sign(H, name, value, how) {
  if (how === 'click') await H.click(`[data-pl-num="${name}"] [data-pl-pick="${value}"]`);
  else {
    await focus(H, name);
    await H.press(value === 0 ? 'ArrowUp' : 'ArrowDown');
  }
  H.w.check((await H.scene()).his[name] === value, `plot: the sign « ${name} » (${value}) by ${how}`);
}
/** What a student reads on the plan: the plot (x + a)(cx + d) — and, on a signboard, its claim x² + w1·x + w0. */
async function seen(H) {
  const el = H.page.locator('[data-pl-plot]');
  const num = async (name) => Number(await el.getAttribute(name));
  const t = { a: await num('data-pl-a'), c: await num('data-pl-c'), d: await num('data-pl-d') };
  const lens = (await H.page.locator('.pl-len').allTextContents()).map((x) => x.replace(/[\s  ]/g, ''));
  H.w.check(
    lens.includes(`${Math.abs(t.a)}m`) && lens.includes(`${Math.abs(t.d)}m`) && lens.includes('x'),
    `plot: the plan writes its lengths (${lens.join(' ')})`,
  );
  return {
    ...t,
    w1: await num('data-pl-w1'),
    w0: await num('data-pl-w0'),
    // each term by each term, by hand
    c1: t.d + t.a * t.c,
    c0: t.a * t.d,
    squares: (x) => (x + t.a) * (t.c * x + t.d),
  };
}
const tapeX = async (H) => Number(await H.page.locator('[data-pl-plot]').getAttribute('data-pl-x'));
const counts = (H) =>
  H.page.evaluate(() =>
    Object.fromEntries(
      [...document.querySelectorAll('[data-pl-bed]')]
        .filter((el) => el.dataset.plCount !== '')
        .map((el) => [el.dataset.plBed, Number(el.dataset.plCount)]),
    ),
  );
/** A miss: the tape counted another number than HIS; nothing right was said; ANOTHER question is dealt. */
async function missed(H, name, before) {
  const off = await say(H);
  const s = await H.scene();
  H.w.check(s.run.ok === false && s.measured > 0, `${name}: the tape measured x and his answer does not hold`);
  H.w.check(/Lemètredit\$?x=/.test(off) && !/faux/i.test(off), `${name}: the tape speaks, never « faux »`);
  H.w.check(!/x\^2|x²/.test(off), `${name}: no expansion is said`);
  H.w.check((await count(H, '[data-pl-row="off"]')) >= 1, `${name}: his answer is kept, marked not equal`);
  H.w.check((await count(H, '.pl-grid')) > 2, `${name}: the plan is drawn with its squares of one metre`);
  await H.shot(`${name} — a wrong answer measured`, { now: true });
  await rest(H);
  const after = await H.scene();
  H.w.check(
    after.miss === 1 && JSON.stringify(after.nums) !== JSON.stringify(before),
    `${name}: a miss, ANOTHER question`,
  );
  H.w.check(after.measured === null && (await count(H, '.pl-grid')) === 0, `${name}: the new plot is not measured`);
}

// ───────────────────────── the plan ─────────────────────────
async function plan(H) {
  H.w.check(
    Boolean(await H.page.$('.pl-root [data-tw-zero="post"][data-tw-mount="foot"]')),
    'plan: Zéro is in the garden on foot — no scooter',
  );
  H.w.check(
    (await H.page.locator('[data-pl-table]').innerText()).includes('s’écriront ici'),
    'plan: his table is empty',
  );
  H.w.check((await H.page.locator('[data-pl-tape]').textContent()) === 'x', 'plan: x is not measured yet');
  // —— the beds: a WRONG corner first (the two lengths added) ——
  const t0 = await seen(H);
  const before = (await H.scene()).nums;
  await setHis(H, { b: t0.d, c: t0.a * t0.c, k: t0.a + t0.d }, ['type', 'buttons', 'keys']);
  await H.shot('plan — three beds announced, before the tape');
  await launch(H);
  const x0 = await tapeX(H);
  const c0 = await counts(H);
  H.w.check(
    c0.bas === t0.d * x0 && c0.droite === t0.a * t0.c * x0 && c0.coin === t0.a * t0.d,
    `plan: each bed shows the squares it counts (${JSON.stringify(c0)}, x = ${x0})`,
  );
  H.w.check(/lecoinnecomptepas/.test(await say(H)), 'plan: the bed that does not fit is named');
  await missed(H, 'plan', before);
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'parts') break;
    const t = await seen(H);
    await setHis(H, { b: t.d, c: t.a * t.c, k: t.a * t.d }, n % 2 ? ['keys', 'type'] : ['type', 'buttons']);
    if (n === 0) {
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'plan: the three beds hold');
      H.w.check(/Quatreparterres,quatreproduits/.test(await say(H)), 'plan: what he found is said');
      H.w.check((await count(H, '.pl-tag.is-fit')) === 3, 'plan: three beds counted, each fits');
      await H.shot('plan — the beds counted by the tape', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— the whole area, reduced ——
  await kindIs(H, 'sum');
  await settled(H);
  let dark = false;
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'sum' || s.once) break;
    const t = await seen(H);
    await setHis(H, { c1: t.c1, c0: t.c0 }, n % 2 ? ['buttons', 'type'] : ['type', 'keys']);
    if (!dark) {
      dark = true;
      await H.theme();
      await H.shot('plan — the whole area announced (dark)');
      await H.theme();
      await launch(H);
      const x = await tapeX(H);
      H.w.check((await counts(H)).all === t.squares(x), `plan: the plot counts ${t.squares(x)} squares (x = ${x})`);
      H.w.check((await H.scene()).run.ok === true, 'plan: the reduced area holds');
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'plan: ONE launch for the key');
  const t = await seen(H);
  await setHis(H, { c1: t.c1, c0: t.c0 }, ['type']);
  await H.shot('plan — the one-launch plot');
  await H.press('Enter');
}

// ───────────────────────── the string ─────────────────────────
async function cordeau(H) {
  H.w.check((await count(H, '.pl-string')) === 1, 'cordeau: a string cuts the plot in two bands');
  const t0 = await seen(H);
  // —— a WRONG band first: a(cx + d) with its second term not multiplied ——
  const before = (await H.scene()).nums;
  await setHis(H, { l1: t0.d, r1: t0.a * t0.c, r0: t0.d }, ['type', 'keys', 'buttons']);
  await launch(H);
  H.w.check(/labandededroitenecomptepas/.test(await say(H)), 'cordeau: the band that does not fit is named');
  await missed(H, 'cordeau', before);
  const deep = new Set();
  let shown = false;
  for (let n = 0; n < 10; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'bands' || s.once) break;
    const t = await seen(H);
    deep.add(t.c);
    await setHis(H, { l1: t.d, r1: t.a * t.c, r0: t.a * t.d }, n % 2 ? ['keys', 'type', 'buttons'] : ['type']);
    if (!shown) {
      shown = true;
      await H.shot('cordeau — two bands announced');
      await launch(H);
      const x = await tapeX(H);
      const c = await counts(H);
      H.w.check(
        c.gauche === x * (t.c * x + t.d) && c.droite === t.a * (t.c * x + t.d),
        `cordeau: each band shows its squares (${JSON.stringify(c)}, x = ${x})`,
      );
      H.w.check(/Deuxdistributivitéssimples/.test(await say(H)), 'cordeau: what he found is said');
      await H.shot('cordeau — the two bands counted', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(deep.has(2), 'cordeau: a depth 2x + d was met');
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'cordeau: ONE launch for the key');
  const t = await seen(H);
  await setHis(H, { l1: t.d, r1: t.a * t.c, r0: t.a * t.d }, ['type']);
  await H.shot('cordeau — the one-launch string');
  await H.press('Enter');
}

// ───────────────────────── the path ─────────────────────────
/** His reduced area, written with a sign and a number for each term. */
async function signedArea(H, c1, c0, hows) {
  await sign(H, 's1', c1 < 0 ? 1 : 0, hows[0]);
  await sign(H, 's0', c0 < 0 ? 1 : 0, hows[1 % hows.length]);
  await setHis(H, { n1: Math.abs(c1), n0: Math.abs(c0) }, ['type', 'buttons']);
}
async function allee(H) {
  const t0 = await seen(H);
  H.w.check(t0.a < 0 || t0.d < 0, 'allee: a path takes width or depth away');
  H.w.check((await count(H, '.pl-old')) === 1, 'allee: the old plot is still drawn, dashed');
  // —— no sign chosen: no launch ——
  const cells = (await H.state()).battery?.cells;
  await H.press('Enter');
  await H.idle();
  H.w.check(/Choisisd’abordlesigne/.test(await say(H)), 'allee: a launch asks for the signs first');
  H.w.check((await H.state()).battery?.cells === cells, 'allee: no launch was spent');
  // —— a WRONG sign first: the last term with the opposite sign ——
  const before = (await H.scene()).nums;
  await signedArea(H, t0.c1, -t0.c0, ['click', 'keys']);
  await launch(H);
  const x0 = await tapeX(H);
  H.w.check((await counts(H)).all === t0.squares(x0), `allee: the plot counts ${t0.squares(x0)} squares (x = ${x0})`);
  await missed(H, 'allee', before);
  const met = new Set();
  let shown = false;
  for (let n = 0; n < 10; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'signs' || s.once) break;
    const t = await seen(H);
    met.add(`${Math.sign(t.a)}${Math.sign(t.d)}`);
    await signedArea(H, t.c1, t.c0, n % 2 ? ['keys', 'click'] : ['click']);
    if (t.a < 0 && t.d < 0 && !shown) {
      shown = true;
      await H.shot('allee — two paths: minus by minus');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'allee: the area with two minus signs holds');
      H.w.check(/Moinsparmoinsdonneplus/.test(await say(H)), 'allee: minus by minus is said');
      await H.shot('allee — counted', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(met.has('-1-1'), `allee: a plot that loses on both sides was met (${[...met].join(' ')})`);
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'allee: ONE launch for the key');
  const t = await seen(H);
  await signedArea(H, t.c1, t.c0, ['keys']);
  await H.shot('allee — the one-launch path');
  await H.press('Enter');
}

// ───────────────────────── the signboard ─────────────────────────
/** His test of a board: a value of x and both sides computed by hand. */
const sides = (t, x) => ({ x, l: t.squares(x), r: x * x + t.w1 * x + t.w0 });
async function panneau(H) {
  const t0 = await seen(H);
  H.w.check(
    flat(await H.page.locator('[data-pl-ask]').innerText()).includes('Lepanneauannonce'),
    'panneau: the board’s claim is read',
  );
  H.w.check(
    flat(await H.page.locator('[data-pl-sign]').innerText()).includes('=x2'),
    'panneau: the claim is written on the signboard, in the garden',
  );
  H.w.check(t0.w1 !== t0.c1 || t0.w0 !== t0.c0, 'panneau: by hand, the board is not the expansion');
  // —— a value for which both sides agree, when there is one: it proves nothing, the question stays ——
  const agree = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((x) => sides(t0, x).l === sides(t0, x).r);
  if (agree !== undefined) {
    const before = (await H.scene()).nums;
    await setHis(H, sides(t0, agree), ['keys', 'type', 'type']);
    await launch(H);
    const s = await H.scene();
    H.w.check(s.run.open === true && s.run.ok === false, `panneau: for x = ${agree} both sides agree`);
    H.w.check(/unevaleurquimarcheneprouverien/.test(await say(H)), 'panneau: a value that works proves nothing');
    await H.shot('panneau — a value that works', { now: true });
    await rest(H);
    const after = await H.scene();
    H.w.check(
      after.miss === 0 && JSON.stringify(after.nums) === JSON.stringify(before),
      'panneau: not a miss — the same board stays',
    );
  }
  H.w.check(agree !== undefined, 'panneau: the first board holds for one value');
  // —— a slip in the computation: not a refutation ——
  const bad = [1, 2, 3].find((x) => sides(t0, x).l !== sides(t0, x).r);
  const before = (await H.scene()).nums;
  await setHis(H, { ...sides(t0, bad), r: sides(t0, bad).r + 1 }, ['type', 'type', 'type']);
  await launch(H);
  const off = await say(H);
  const s1 = await H.scene();
  H.w.check(s1.run.ok === false && s1.run.open === false, 'panneau: a computation that is not the board’s');
  H.w.check(/Lepanneaunedonnepastonnombre/.test(off) && !/faux/i.test(off), 'panneau: which side is off is said');
  H.w.check(!off.includes(`$${sides(t0, bad).r}$`), 'panneau: the board’s own value is not said');
  await rest(H);
  const s2 = await H.scene();
  H.w.check(s2.miss === 1 && JSON.stringify(s2.nums) !== JSON.stringify(before), 'panneau: a miss, ANOTHER board');
  let shown = false;
  for (let n = 0; n < 10; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'check' || s.once) break;
    const t = await seen(H);
    const x = [2, 1, 3, 4].find((v) => sides(t, v).l !== sides(t, v).r);
    await setHis(H, sides(t, x), n % 2 ? ['buttons', 'type', 'type'] : ['type']);
    if (!shown) {
      shown = true;
      await H.shot('panneau — a value chosen, both sides computed');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, `panneau: x = ${x} refutes the board`);
      H.w.check((await counts(H)).all === sides(t, x).l, 'panneau: the plot drawn for his x counts his number');
      H.w.check(/lepanneauestréfuté/.test(await say(H)), 'panneau: one value is enough');
      await H.shot('panneau — the board refuted', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'panneau: ONE launch for the key');
  const t = await seen(H);
  const x = [2, 3, 1].find((v) => sides(t, v).l !== sides(t, v).r);
  await setHis(H, sides(t, x), ['type']);
  await H.shot('panneau — the one-launch board');
  await H.press('Enter');
}

export default {
  keptWorld: { word: 'dalles', id: 'slab-yard' },
  places: {
    echauffement: warmupWalk({ link: /^\/courses\/college\/(5e|4e|3e)\/nombres_calculs\//, questions: 6 }),
    plan,
    cordeau,
    allee,
    panneau,
  },
};
