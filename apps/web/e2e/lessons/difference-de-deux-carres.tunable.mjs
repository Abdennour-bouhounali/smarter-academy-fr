// The places of `difference-de-deux-carres` in « Le monde réglable » (kind `plot`), played BY HAND by
// `e2e/tunable-world.mjs`. The walk reads what a student reads — the lengths of the plot on the plan, the AREA written
// on the pond — and computes every answer itself; it never reads the lesson's answers. In each place a WRONG answer
// first (the tape measures x, the squares are counted against HIS expression, the right one is not said, another
// question is dealt), then the right ones through the student's ways: digits typed, ↑ ↓, the − + buttons, the sign
// buttons; one launch at the end.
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
/** What a student reads on the plan: the lengths added or taken (a wide, d deep), the side cx, a pond's area. */
async function seen(H) {
  const el = H.page.locator('[data-pl-plot]');
  const num = async (name) => Number(await el.getAttribute(name));
  const t = {
    a: await num('data-pl-a'),
    c: await num('data-pl-c'),
    d: await num('data-pl-d'),
    pond: await num('data-pl-pond'),
  };
  const lens = (await H.page.locator('.pl-len').allTextContents()).map((x) => x.replace(/[\s  ]/g, ''));
  H.w.check(
    [t.a, t.d].filter(Boolean).every((v) => lens.includes(`${Math.abs(v)}m`)) &&
      lens.includes(t.c === 1 ? 'x' : `${t.c}x`),
    `plot: the plan writes its lengths (${lens.join(' ')})`,
  );
  if (t.pond) H.w.check(lens.includes(`${t.pond}m²`), `plot: the pond shows its area (${lens.join(' ')})`);
  return t;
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
  H.w.check(!/x\^2|x²|\(x/.test(off), `${name}: no expression is said`);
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

// ───────────────────────── the exchange ─────────────────────────
async function echange(H) {
  H.w.check(
    Boolean(await H.page.$('.pl-root [data-tw-zero="post"][data-tw-mount="foot"]')),
    'echange: Zéro is in the garden on foot — no scooter',
  );
  const t0 = await seen(H);
  H.w.check(t0.a < 0 && t0.d === -t0.a && t0.c === 1, 'echange: the same length is taken and given back');
  H.w.check((await count(H, '.pl-old')) === 1, 'echange: the old square is still drawn, dashed');
  // —— a WRONG answer first: « the same area », nothing lost ——
  const before = (await H.scene()).nums;
  H.w.check((await H.scene()).his.k === 0, 'echange: his loss starts at 0');
  await H.shot('echange — « the same area » announced, before the tape');
  await launch(H);
  const x0 = await tapeX(H);
  H.w.check(
    (await counts(H)).all === (x0 + t0.a) * (x0 + t0.d),
    `echange: the new plot is counted (${(x0 + t0.a) * (x0 + t0.d)} squares, x = ${x0})`,
  );
  H.w.check((await count(H, '[data-pl-corner]')) === 0, 'echange: the missing corner is not shown after a miss');
  await missed(H, 'echange', before);
  const lost = new Map();
  let shown = false;
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'swap') break;
    const t = await seen(H);
    const k = -t.a * t.d;
    await setHis(H, { k }, [n % 3 === 0 ? 'type' : n % 3 === 1 ? 'buttons' : 'keys']);
    if (!shown) {
      shown = true;
      await launch(H);
      const x = await tapeX(H);
      H.w.check((await H.scene()).run.ok === true, 'echange: the loss holds');
      H.w.check(x * x - (await counts(H)).all === k, `echange: the old square minus the new plot is ${k} (x = ${x})`);
      H.w.check((await count(H, '[data-pl-corner]')) === 1, 'echange: the corner the band does not cover is drawn');
      H.w.check(/ilmanqueuncoinde/.test(await say(H)), 'echange: what he found is said');
      await H.shot('echange — the loss counted, the missing corner', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
    lost.set(k, (lost.get(k) ?? 0) + 1);
  }
  H.w.check(
    [...lost.values()].some((v) => v >= 2) || lost.size >= 2,
    `echange: several exchanges were measured (${[...lost.keys()].join(' ')})`,
  );
  // —— a side 2x, 3x: a WRONG square first is not played here (one miss per place is enough): the right ones ——
  await kindIs(H, 'swapx');
  await settled(H);
  let dark = false;
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'swapx' || s.once) break;
    const t = await seen(H);
    H.w.check(t.c >= 2, `echange: a side ${t.c}x`);
    await setHis(H, { m: t.c * t.c, k: -t.a * t.d }, n % 2 ? ['buttons', 'type'] : ['type', 'keys']);
    if (!dark) {
      dark = true;
      await H.theme();
      await H.shot('echange — a side 2x announced (dark)');
      await H.theme();
      await launch(H);
      const x = await tapeX(H);
      H.w.check(
        (await counts(H)).all === (t.c * x + t.a) * (t.c * x + t.d),
        `echange: the plot of side ${t.c}x is counted (x = ${x})`,
      );
      H.w.check((await H.scene()).run.ok === true, 'echange: the area with a squared coefficient holds');
      H.w.check(/estaucarréluiaussi/.test(await say(H)), 'echange: the coefficient squared is said');
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'echange: ONE launch for the key');
  const t = await seen(H);
  await setHis(H, { m: t.c * t.c, k: -t.a * t.d }, ['type']);
  await H.shot('echange — the one-launch exchange');
  await H.press('Enter');
}

// ───────────────────────── the pond ─────────────────────────
async function bassin(H) {
  const t0 = await seen(H);
  H.w.check(t0.pond > 0 && t0.a === 0 && t0.d === 0, 'bassin: a square plot with a pond');
  H.w.check(
    (await count(H, '.pl-pond')) === 1 && (await count(H, '[data-pl-order]')) === 1,
    'bassin: the pond and his rectangle are drawn',
  );
  const b0 = Math.round(Math.sqrt(t0.pond));
  H.w.check(b0 * b0 === t0.pond, `bassin: the pond's area is a square (${t0.pond})`);
  // —— a WRONG rectangle first: the side taken for half the area, or 1 more ——
  const before = (await H.scene()).nums;
  const off = b0 === 1 ? 2 : b0 - 1;
  await setHis(H, { p: off, q: off }, ['type', 'buttons']);
  await H.shot('bassin — a wrong rectangle ordered, before the tape');
  await launch(H);
  const x0 = await tapeX(H);
  const c0 = await counts(H);
  H.w.check(
    c0.all === (t0.c * x0) ** 2 - t0.pond && c0.his === (t0.c * x0 + off) * (t0.c * x0 - off),
    `bassin: both areas are counted (${JSON.stringify(c0)}, x = ${x0})`,
  );
  H.w.check(/tonrectanglecompte/.test(await say(H)), 'bassin: his rectangle against the plot is said');
  await missed(H, 'bassin', before);
  const sides = new Set();
  let shown = false;
  for (let n = 0; n < 10; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'pond' || s.once) break;
    const t = await seen(H);
    sides.add(t.c);
    const b = Math.round(Math.sqrt(t.pond));
    await setHis(H, { p: b, q: b }, n % 2 ? ['keys', 'type'] : ['type', 'buttons']);
    if (!shown) {
      shown = true;
      await H.shot('bassin — the rectangle ordered');
      await launch(H);
      const x = await tapeX(H);
      const c = await counts(H);
      H.w.check(
        c.all === c.his && c.his === (t.c * x + b) * (t.c * x - b),
        `bassin: the two areas are equal (${c.all})`,
      );
      H.w.check((await H.scene()).run.ok === true, 'bassin: the rectangle holds');
      H.w.check(/Unedifférencededeuxcarrésdevientunproduit/.test(await say(H)), 'bassin: what he found is said');
      await H.shot('bassin — the two areas counted', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(sides.has(2), `bassin: a side 2x was met (${[...sides].join(' ')})`);
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'bassin: ONE launch for the key');
  const t = await seen(H);
  const b = Math.round(Math.sqrt(t.pond));
  await setHis(H, { p: b, q: b }, ['type']);
  await H.shot('bassin — the one-launch pond');
  await H.press('Enter');
}

// ───────────────────────── the square ─────────────────────────
async function signedArea(H, c1, c0, hows) {
  await sign(H, 's1', c1 < 0 ? 1 : 0, hows[0]);
  await sign(H, 's0', c0 < 0 ? 1 : 0, hows[1 % hows.length]);
  await setHis(H, { n1: Math.abs(c1), n0: Math.abs(c0) }, ['type', 'buttons']);
}
async function carre(H) {
  const t0 = await seen(H);
  H.w.check(t0.a > 0 && t0.a === t0.d, 'carre: the plot grows by the same length on both sides');
  // —— a WRONG answer first: the two squares only, the double product forgotten ——
  const before = (await H.scene()).nums;
  await setHis(H, { c1: 0, c0: t0.a * t0.a }, ['type', 'type']);
  await launch(H);
  const x0 = await tapeX(H);
  H.w.check(
    (await counts(H)).all === (x0 + t0.a) ** 2,
    `carre: the square counts ${(x0 + t0.a) ** 2} squares (x = ${x0})`,
  );
  await missed(H, 'carre', before);
  let shown = false;
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'sum') break;
    const t = await seen(H);
    await setHis(H, { c1: 2 * t.a, c0: t.a * t.a }, n % 2 ? ['buttons', 'type'] : ['type', 'keys']);
    if (!shown) {
      shown = true;
      await H.shot('carre — the square of a sum announced');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'carre: two squares and a double product hold');
      await H.shot('carre — the four beds counted', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— smaller: the square of a difference ——
  await kindIs(H, 'signs');
  await settled(H);
  shown = false;
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'signs' || s.once) break;
    const t = await seen(H);
    H.w.check(t.a < 0 && t.a === t.d, 'carre: two paths take the same length');
    await signedArea(H, 2 * t.a, t.a * t.a, n % 2 ? ['keys', 'click'] : ['click']);
    if (!shown) {
      shown = true;
      await H.shot('carre — the square of a difference announced');
      await launch(H);
      const x = await tapeX(H);
      H.w.check((await counts(H)).all === (x + t.a) ** 2, `carre: the smaller square counts ${(x + t.a) ** 2}`);
      H.w.check((await H.scene()).run.ok === true, 'carre: the double product taken away, the last square added');
      await H.shot('carre — the smaller square counted', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'carre: ONE launch for the key');
  const t = await seen(H);
  await signedArea(H, 2 * t.a, t.a * t.a, ['keys']);
  await H.shot('carre — the one-launch square');
  await H.press('Enter');
}

export default {
  keptWorld: { word: 'dalles', id: 'slab-yard' },
  places: {
    echauffement: warmupWalk({ link: /^\/courses\/college\/(5e|4e|3e)\/nombres_calculs\//, questions: 6 }),
    echange,
    bassin,
    carre,
  },
};
