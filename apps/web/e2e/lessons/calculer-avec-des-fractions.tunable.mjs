// The places of `calculer-avec-des-fractions` in « Le monde réglable » (kind `jug`), played BY HAND by
// `e2e/tunable-world.mjs`. The walk reads what a student reads — the words of the order, the fractions on the ticket,
// the recipe — and computes every answer itself with its own fractions; it never reads the lesson's answers. In each
// place a WRONG announcement first (the bar plays it, gives no right number, deals another question), then the right
// ones through the student's ways: digits typed, ↑ ↓, the − + buttons, the sign buttons; at the recipe the sign done
// first is tapped IN the recipe or reached with ← → and chosen with Entrée or ↑; one launch at the end.
import { flat, launch, rest, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

// —— fractions by hand: a pair [n, d], reduced ——
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
const red = (n, d) => [n / g(n, d), d / g(n, d)];
const DO = {
  '+': ([a, b], [c, d]) => red(a * d + c * b, b * d),
  '−': ([a, b], [c, d]) => red(a * d - c * b, b * d),
  '×': ([a, b], [c, d]) => red(a * c, b * d),
  '÷': ([a, b], [c, d]) => red(a * d, b * c),
};
const SIGNS = ['+', '−', '×', '÷'];
const frac = (t) => {
  const [n, d = '1'] = t.split('/');
  return [Number(n), Number(d)];
};
const tex = ([n, d]) => (d === 1 ? String(n) : `\\frac{${n}}{${d}}`);
const near = (a, b) => Math.abs(a - b) < 0.004;

const kindIs = (H, kind) => H.until((k) => window.__tunable.state().scene?.kind === k, kind);
const once = async (H) => {
  await H.until(() => window.__tunable.state().scene?.once === true);
  await settled(H);
};
const say = async (H) => flat((await H.state()).say);
const asked = (H) => H.page.locator('[data-jg-ask]').innerText();
const count = (H, sel) => H.page.locator(sel).count();
const WAYS = ['type', 'keys', 'buttons'];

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
        await H.click(`[data-jg-num="${name}"] button[aria-label="${label}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'type') await H.typeNumber(v);
    else await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `jug: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
/** Chooses a sign: by its button, or with ↑ from the keyboard. */
async function choose(H, name, value, how) {
  if (how === 'click') await H.click(`[data-jg-num="${name}"] [data-jg-pick="${value}"]`);
  else {
    await focus(H, name);
    for (let k = 0; k < 6 && (await H.scene()).his[name] !== value; k += 1) await H.press('ArrowUp');
  }
  H.w.check((await H.scene()).his[name] === value, `jug: « ${name} » chosen (${value}) by ${how}`);
}

// ───────────────────────── the pitcher ─────────────────────────
/** The order as a student reads it: its words say which operation, the ticket carries the two fractions. */
async function orderSeen(H) {
  const words = await asked(H);
  const sign = /en tout/.test(words)
    ? '+'
    : /reste-t-il/.test(words)
      ? '−'
      : /sont bus/.test(words)
        ? '×'
        : /verres/.test(words)
          ? '÷'
          : null;
  const el = H.page.locator('[data-jg-ticket] b');
  return { sign, A: frac(await el.getAttribute('data-jg-a')), B: frac(await el.getAttribute('data-jg-b')) };
}
async function pichet(H) {
  H.w.check(
    Boolean(await H.page.$('.jg-root [data-tw-zero="post"][data-tw-mount="foot"]')),
    'pichet: Zéro is at the fête on foot — no scooter',
  );
  H.w.check(
    (await H.page.locator('[data-jg-table]').innerText()).includes('s’écriront ici'),
    'pichet: his table is empty',
  );
  // —— nothing chosen: no launch ——
  const cells = (await H.state()).battery?.cells;
  await H.press('Enter');
  await H.idle();
  H.w.check(/Choisisd’abordl’opération/.test(await say(H)), 'pichet: a launch asks for an operation first');
  H.w.check((await H.state()).battery?.cells === cells, 'pichet: no launch was spent');
  // —— a WRONG operation first: the bar plays HIS calculation ——
  const o0 = await orderSeen(H);
  H.w.check(o0.sign !== null, `pichet: the order’s words tell its operation (${o0.sign})`);
  const wrong = o0.sign === '×' ? '+' : '×';
  const before = (await H.scene()).nums;
  await choose(H, 'op', SIGNS.indexOf(wrong), 'click');
  await H.shot('pichet — an operation chosen, before the launch');
  await launch(H);
  const mine = DO[wrong](o0.A, o0.B);
  const off = await say(H);
  H.w.check(
    (await H.scene()).run.ok === false && off.includes(`=${tex(mine)}$`),
    `pichet: the bar plays HIS calculation (${mine.join('/')})`,
  );
  H.w.check(
    /Relislacommande/.test(off) && !off.includes(`=${tex(DO[o0.sign](o0.A, o0.B))}$`),
    'pichet: the order’s own result is not said',
  );
  await H.shot('pichet — his calculation played', { now: true });
  await rest(H);
  const s0 = await H.scene();
  H.w.check(s0.miss === 1 && JSON.stringify(s0.nums) !== JSON.stringify(before), 'pichet: a miss, ANOTHER order');
  const met = new Set([o0.sign]); // the first order was read, then missed on purpose
  for (let n = 0; n < 10; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'op' || s.once) break;
    const o = await orderSeen(H);
    met.add(o.sign);
    await choose(H, 'op', SIGNS.indexOf(o.sign), n % 2 ? 'keys' : 'click');
    if (o.sign === '÷') {
      await launch(H);
      const r = DO['÷'](o.A, o.B);
      H.w.check((await H.scene()).glasses === r[0] && r[1] === 1, `pichet: ${r[0]} glasses are filled`);
      await H.shot('pichet — a division fills glasses', { now: true });
      await rest(H);
    } else if (o.sign === '×' && !met.has('shot')) {
      met.add('shot');
      await H.theme();
      await H.shot('pichet — a fraction OF a quantity (dark)');
      await H.theme();
      await launch(H);
      H.w.check(
        near((await H.scene()).level, DO['×'](o.A, o.B)[0] / DO['×'](o.A, o.B)[1]),
        'pichet: the level falls to the part drunk',
      );
      H.w.check(/onmultiplie/.test(await say(H)), 'pichet: the words that told the operation are said');
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(
    ['+', '−', '×', '÷'].every((x) => met.has(x)),
    'pichet: the four operations were met',
  );
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'pichet: ONE launch for the key');
  const o = await orderSeen(H);
  await choose(H, 'op', SIGNS.indexOf(o.sign), 'keys');
  await H.shot('pichet — the one-launch order');
  await H.press('Enter');
}

// ───────────────────────── the tank ─────────────────────────
/** The two servings on the ticket: a/b of the tank, then c/d of what is left (and the tank's litres). */
async function servings(H) {
  const el = H.page.locator('[data-jg-ticket] b');
  const [A, B] = [frac(await el.getAttribute('data-jg-a')), frac(await el.getAttribute('data-jg-b'))];
  const first = DO['−']([1, 1], A);
  const second = DO['×'](B, first);
  return { A, B, first, second, left: DO['−'](first, second), Q: Number(await el.getAttribute('data-jg-q')) || null };
}
async function cuve(H) {
  // —— he serves by hand: the tank cut, then WHAT IS LEFT cut ——
  const t0 = await servings(H);
  H.w.check(near((await H.scene()).level, 1), 'cuve: the tank is full');
  await setHis(H, { d: t0.A[1], n: t0.A[0] }, ['buttons']);
  H.w.check((await count(H, '.jg-cut')) === t0.A[1] - 1, `cuve: the tank is cut in ${t0.A[1]} equal parts`);
  H.w.check(
    (await count(H, '[data-jg-tank] rect[fill="url(#jg-hatch)"]')) === t0.A[0],
    'cuve: the parts he takes are hatched',
  );
  await H.shot('cuve — the tank cut, his part hatched');
  await launch(H);
  H.w.check(
    near((await H.scene()).level, t0.first[0] / t0.first[1]) && (await H.scene()).step === 1,
    'cuve: the first serving is poured',
  );
  await rest(H);
  // a wrong second part: poured, then poured back — no miss, he sets it again
  const more = t0.B[0] + 1;
  await setHis(H, { d: t0.B[1], n: more }, ['keys']);
  await H.shot('cuve — WHAT IS LEFT cut, a part too many');
  await launch(H);
  H.w.check(/paslapartcommandée/.test(await say(H)), 'cuve: a part that is not the order is told');
  await rest(H);
  const back = await H.scene();
  H.w.check(
    back.miss === 0 && back.step === 1 && near(back.level, t0.first[0] / t0.first[1]),
    'cuve: it is poured back — no miss, the same serving again',
  );
  await setHis(H, { d: t0.B[1], n: t0.B[0] }, ['type']);
  await launch(H);
  const told = await say(H);
  H.w.check(
    told.includes(`${tex(t0.B)}\\times${tex(t0.first)}=${tex(t0.second)}`),
    'cuve: the second serving is said as a fraction of the WHOLE tank',
  );
  H.w.check(near((await H.scene()).level, t0.left[0] / t0.left[1]), 'cuve: what is left is what the walk computed');
  await H.shot('cuve — the second serving, taken in what was left', { now: true });
  await rest(H);
  for (let n = 0; n < 4; n += 1) {
    if ((await H.scene()).kind !== 'serve') break;
    const t = await servings(H);
    const step = (await H.scene()).step;
    const f = step === 0 ? t.A : t.B;
    await setHis(H, { d: f[1], n: f[0] }, [WAYS[n % WAYS.length]]);
    await H.pull();
    await settled(H);
  }
  // —— what is left, announced: the two fractions ADDED first ——
  await kindIs(H, 'rest');
  await settled(H);
  const t1 = await servings(H);
  const added = DO['−']([1, 1], DO['+'](t1.A, t1.B));
  const nums1 = (await H.scene()).nums;
  await setHis(H, { p: added[0], q: added[1] }, ['type']);
  H.w.check((await count(H, `[data-jg-flag="${added[0]}/${added[1]}"]`)) === 1, 'cuve: his flag is set on the tank');
  await H.shot('cuve — his flag, before the service');
  await launch(H);
  const off = await say(H);
  H.w.check(
    (await H.scene()).run.ok === false && /nes’arrêtepaslà/.test(off),
    'cuve: the juice does not stop at his flag',
  );
  H.w.check(
    !off.includes(tex(t1.left)) && (await H.page.getAttribute('[data-jg-tank]', 'data-jg-level')) === '',
    'cuve: the right fraction is neither said nor written',
  );
  await H.shot('cuve — the juice stops elsewhere', { now: true });
  await rest(H);
  const s1 = await H.scene();
  H.w.check(s1.miss === 1 && JSON.stringify(s1.nums) !== JSON.stringify(nums1), 'cuve: a miss, ANOTHER tank');
  // the right level, not irreducible
  const t2 = await servings(H);
  await setHis(H, { p: t2.left[0] * 2, q: t2.left[1] * 2 }, ['keys']);
  await launch(H);
  H.w.check(
    (await H.scene()).run.ok === false && /irréductible/.test(await say(H)),
    'cuve: a fraction that is not irreducible is refused',
  );
  await rest(H);
  H.w.check((await H.scene()).miss === 2, 'cuve: it is a miss');
  for (let n = 0; n < 6; n += 1) {
    if ((await H.scene()).kind !== 'rest') break;
    const t = await servings(H);
    await setHis(H, { p: t.left[0], q: t.left[1] }, [WAYS[n % WAYS.length]]);
    if (n === 0) {
      await launch(H);
      H.w.check(
        (await H.page.getAttribute('[data-jg-tank]', 'data-jg-level')) === `\\dfrac{${t.left[0]}}{${t.left[1]}}`,
        'cuve: the juice stops at his flag, its value is written',
      );
      await H.shot('cuve — the juice stops at his flag', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— in litres: both fractions taken in the WHOLE tank first ——
  await kindIs(H, 'litres');
  await settled(H);
  const t3 = await servings(H);
  const whole = t3.Q - (t3.A[0] * t3.Q) / t3.A[1] - (t3.B[0] * t3.Q) / t3.B[1];
  const nums3 = (await H.scene()).nums;
  await setHis(H, { y: Math.max(0, Math.round(whole)) }, ['type']);
  await launch(H);
  H.w.check(
    (await H.scene()).run.ok === false && /nes’arrêtepasàtonrepère/.test(await say(H)),
    'cuve: litres counted in the whole tank are not what is left',
  );
  await rest(H);
  const s3 = await H.scene();
  H.w.check(s3.miss === 3 && JSON.stringify(s3.nums) !== JSON.stringify(nums3), 'cuve: a miss, ANOTHER tank');
  for (let n = 0; n < 6; n += 1) {
    if ((await H.scene()).kind !== 'litres') break;
    const t = await servings(H);
    await setHis(H, { y: (t.left[0] * t.Q) / t.left[1] }, [n % 2 ? 'buttons' : 'type']);
    if (n === 0) await H.shot('cuve — litres announced');
    await H.pull();
    await settled(H);
  }
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'cuve: ONE launch for the key');
  const t = await servings(H);
  await setHis(H, { p: t.left[0], q: t.left[1] }, ['keys', 'type']);
  await H.shot('cuve — the one-launch tank');
  await H.press('Enter');
}

// ───────────────────────── the recipe ─────────────────────────
/** A fraction as the recipe's line writes it: « 1/4 », « 1 », « −1/2 ». */
const fs = ([n, d]) => `${String(n).replace('-', '−')}${d === 1 ? '' : `/${d}`}`;
/** The recipe as the ticket writes it: « 1/4 + 3/4 × 1/3 », « ( 1/2 + 1/4 ) × 2/3 » — computed by the priorities,
 *  and the line each order makes of it (the two fractions a sign joins replaced by their result). */
async function recipeSeen(H) {
  const t = (await H.page.getAttribute('[data-jg-expr]', 'data-jg-expr')).split(' ');
  const brackets = t[0] === '(';
  const [A, o1, B, o2, C] = t.filter((x) => x !== '(' && x !== ')').map((x) => (SIGNS.includes(x) ? x : frac(x)));
  const strong = (o) => o === '×' || o === '÷';
  const first = brackets || strong(o1) || !strong(o2) ? 1 : 2;
  const by = (k) => (k === 1 ? DO[o2](DO[o1](A, B), C) : DO[o1](A, DO[o2](B, C)));
  const line = (k) => (k === 1 ? [fs(DO[o1](A, B)), o2, fs(C)] : [fs(A), o1, fs(DO[o2](B, C))]).join(' ');
  return { first, value: by(first), other: by(first === 1 ? 2 : 1), line, brackets };
}
/** He chooses the sign he does first IN the recipe: tapped, or reached with ← → and chosen with Entrée or ↑. */
async function pickSign(H, k, how) {
  const tries = (await H.scene()).tries;
  if (how === 'click') await H.click(`[data-jg-sign="${k}"]`);
  else {
    for (let n = 0; n < 6 && (await H.scene()).handle !== 'first'; n += 1) await H.press('ArrowRight');
    let s = await H.scene();
    for (let n = 0; n < 3 && s.cursor !== k; n += 1) {
      await H.press(s.cursor < k ? 'ArrowRight' : 'ArrowLeft');
      s = await H.scene();
    }
    H.w.check(s.handle === 'first' && s.cursor === k, `recette: the keys are on the recipe’s sign ${k}`);
    await H.press(how === 'up' ? 'ArrowUp' : 'Enter');
  }
  const s = await H.scene();
  H.w.check(
    s.his.first === k && s.handle === 'p' && s.tries === tries && !s.running,
    `recette: sign ${k} chosen in the recipe by ${how} — no launch, the keys go on to the result`,
  );
}
const lineSeen = (H) => H.page.getAttribute('[data-jg-line]', 'data-jg-line');
async function recette(H) {
  // —— the order is chosen ON the recipe: no row of sign buttons on the bar ——
  H.w.check(
    (await count(H, '[data-jg-bar="calc"] [data-jg-pick]')) === 0 && (await count(H, '[data-jg-sign]')) === 2,
    'recette: the recipe’s two signs are the handles, the bar has no sign button',
  );
  H.w.check((await count(H, '[data-jg-line]')) === 0, 'recette: no line before a sign is chosen');
  // —— nothing chosen: no launch ——
  await H.press('Enter');
  await H.idle();
  H.w.check(/Touched’abord,danslarecette/.test(await say(H)), 'recette: a launch asks for a sign of the recipe first');
  // —— the OTHER order first, by hand: the bar writes HIS line; he changes his mind, then back ——
  const r0 = await recipeSeen(H);
  const nums0 = (await H.scene()).nums;
  const wrong = r0.first === 1 ? 2 : 1;
  await pickSign(H, wrong, 'click');
  H.w.check((await lineSeen(H)) === r0.line(wrong), `recette: HIS next line is written (${r0.line(wrong)})`);
  await pickSign(H, r0.first, 'click');
  H.w.check((await lineSeen(H)) === r0.line(r0.first), 'recette: another sign, the line is rewritten');
  await pickSign(H, wrong, 'click');
  await setHis(H, { p: r0.other[0], q: r0.other[1] }, ['type']);
  await H.shot('recette — his sign tapped in the recipe, his next line');
  await launch(H);
  const off = await say(H);
  H.w.check(
    (await H.scene()).run.ok === false &&
      /Tucommencespar/.test(off) &&
      off.includes(tex(r0.other)) &&
      flat(off).includes('larecettedevient'),
    'recette: HIS order, the line it made and what it gives are said',
  );
  H.w.check(
    !off.includes(tex(r0.value)) && !/passent|parenthèses/.test(off) && (await count(H, '[data-jg-mark]')) === 1,
    'recette: the recipe’s mark is shown; neither its value nor the right order is said',
  );
  await H.shot('recette — his result beside the recipe’s mark', { now: true });
  await rest(H);
  const s0 = await H.scene();
  H.w.check(s0.miss === 1 && JSON.stringify(s0.nums) !== JSON.stringify(nums0), 'recette: a miss, ANOTHER recipe');
  // the right order by the keys (Entrée chooses, launches nothing), a result that is not irreducible
  const r1 = await recipeSeen(H);
  await pickSign(H, r1.first, 'enter');
  H.w.check((await lineSeen(H)) === r1.line(r1.first), 'recette: the line of the sign chosen by the keys');
  await setHis(H, { p: r1.value[0] * 2, q: r1.value[1] * 2 }, ['keys']);
  await launch(H);
  H.w.check(
    (await H.scene()).run.ok === false && /irréductible/.test(await say(H)),
    'recette: a result that is not irreducible is refused',
  );
  await rest(H);
  let bracketsMet = false;
  const HOWS = ['up', 'click', 'enter'];
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'calc' || s.once) break;
    const r = await recipeSeen(H);
    await pickSign(H, r.first, HOWS[n % HOWS.length]);
    await setHis(H, { p: r.value[0], q: r.value[1] }, [WAYS[n % WAYS.length]]);
    if (r.brackets && !bracketsMet) {
      bracketsMet = true;
      await H.theme();
      await H.shot('recette — brackets, his next line (dark)');
      await H.theme();
      await launch(H);
      H.w.check(
        (await H.scene()).run.ok === true && /parenthèses/.test(await say(H)),
        'recette: the brackets come first',
      );
      await H.shot('recette — the pitcher reaches the recipe’s mark', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(bracketsMet, 'recette: a recipe with brackets was met');
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'recette: ONE launch for the key');
  const r = await recipeSeen(H);
  await pickSign(H, r.first, 'up');
  await setHis(H, { p: r.value[0], q: r.value[1] }, ['type', 'keys']);
  await H.shot('recette — the one-launch recipe');
  await H.press('Enter');
}

export default {
  keptWorld: { word: 'ile', id: 'riddle-isle' },
  places: {
    echauffement: warmupWalk({ link: /^\/courses\/college\/3e\/nombres_calculs\//, questions: 6 }),
    pichet,
    cuve,
    recette,
  },
};
