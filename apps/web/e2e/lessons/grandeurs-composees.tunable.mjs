// The places of `grandeurs-composees` in « Le monde réglable » (kind `rate`, « Le centre aquatique » the day before
// it opens: the round of measures, the opening day, the board of units), played BY HAND by `e2e/tunable-world.mjs`.
// The walk reads what a student reads — the two measures of the question, the quantity and the measure known, the
// calculation on the board, the words on the buttons — and computes every answer itself; it never reads the lesson's
// answers. In each place WRONG answers first (the pool plays them, tells no right answer, deals another question),
// then the right ones through the student's ways: the buttons, digits typed, the digit of a word's rank, ↑ ↓; one
// launch at the end.
import { flat, launch, rest, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

const say = async (H) => flat((await H.state()).say);
const count = (H, sel) => H.page.locator(sel).count();
/** A handle that is a word he chooses. */
const isWord = (name) => name === 'unit' || name === 'op';
/** The words on the buttons of a choice, with the value each one sets. */
const picksOf = (H, name) =>
  H.page.$$eval(`[data-rt-num="${name}"] [data-rt-pick]`, (b) =>
    b.map((x) => ({ v: Number(x.dataset.rtPick), text: x.textContent.replace(/\s/g, '') })),
  );

async function focus(H, name) {
  for (let k = 0; k < 4; k += 1) {
    if ((await H.scene()).handle === name) return;
    await H.press('ArrowRight');
  }
}
/**
 * Sets his handles to `want` (in this order), each by one of the student's ways. A WORD: its 'button', the 'digit'
 * of its rank on the screen, or ↑ ('keys'). A NUMBER: digits typed ('type'), ↑ ↓ ('keys'), the − + 'buttons'.
 */
async function setHis(H, want, hows) {
  for (const [i, [name, v]] of Object.entries(want).entries()) {
    const now = (await H.scene()).his[name];
    if (v === now) continue;
    const how = hows[i % hows.length];
    if (isWord(name)) {
      if (how === 'button' || how === 'type' || how === 'buttons') {
        await H.click(`[data-rt-num="${name}"] [data-rt-pick="${v}"]`);
        continue;
      }
      await focus(H, name);
      const list = (await picksOf(H, name)).map((p) => p.v);
      if (how === 'digit') await H.press(String(list.indexOf(v) + 1));
      else
        for (let k = 0; k < list.length + 1; k += 1) {
          if ((await H.scene()).his[name] === v) break;
          await H.press('ArrowUp');
        }
      continue;
    }
    if (how === 'buttons') {
      const up = v > now;
      const gap = Math.abs(v - now);
      const tens = Math.floor(gap / 10);
      for (let k = 0; k < tens; k += 1)
        await H.click(`[data-rt-num="${name}"] button[aria-label="${up ? 'plus 10' : 'moins 10'}"]`);
      for (let k = 0; k < gap - 10 * tens; k += 1)
        await H.click(`[data-rt-num="${name}"] button[aria-label="${up ? 'plus' : 'moins'}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'keys' && Math.abs(v - now) <= 12) await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
    else await H.typeNumber(v);
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `rate: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
async function inPool(H, tag, kind) {
  const root = H.page.locator('.rt-root');
  H.w.check((await root.getAttribute('data-rt-goal')) === kind, `${tag}: he is in the pool's room (${kind})`);
  H.w.check(Boolean(await H.page.$('[data-rt-host]')), `${tag}: the room's host is there`);
  H.w.check(
    Boolean(await H.page.$('.rt-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.rt-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter by the pool`,
  );
  H.w.check(!/€|euro|prix|gagn/i.test(await root.innerText()), `${tag}: no money in the pool`);
  H.w.check((await count(H, '[data-rt-view]')) === 1, `${tag}: the room shows what is measured`);
  H.w.check((await count(H, '[data-rt-ask]')) === 1, `${tag}: the host's question is on the screen`);
}
/** Enter without a word chosen: nothing is spent, Zéro says what is missing. */
async function nothingChosen(H, tag, word) {
  const cells = (await H.state()).battery?.cells;
  await H.press('Enter');
  await H.page.waitForTimeout(300);
  H.w.check((await H.state()).battery?.cells === cells, `${tag}: without ${word}, no launch is spent`);
  H.w.check((await H.scene()).run === null, `${tag}: nothing is played`);
}
/** A miss: HIS answer was played; nothing right is said or written; ANOTHER question is dealt. */
async function missed(H, name, before, misses, hidden = []) {
  const off = await say(H);
  const s = await H.scene();
  H.w.check(s.run.ok === false, `${name}: his answer does not hold`);
  H.w.check(!/faux/i.test(off) && off.length > 20, `${name}: Zéro says what the pool shows, never « faux »`);
  const line = flat((await H.state()).formula);
  const rows = flat(s.rows.join(' '));
  for (const t of hidden)
    H.w.check(
      !off.includes(t) && !line.includes(t) && !rows.includes(t),
      `${name}: the right answer (${t}) is not told`,
    );
  H.w.check((await count(H, '[data-rt-row="off"]')) >= 1, `${name}: his answer is kept, marked off`);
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
async function through(H, tag, g, answer, hows, { before, shown, after } = {}) {
  let first = true;
  let n = 0;
  for (; n < 8; n += 1) {
    const s = await H.scene();
    if (s.goal !== g || s.done) break;
    const want = await answer();
    await setHis(H, want, hows[n % hows.length]);
    if (first) {
      first = false;
      if (before) await H.shot(before);
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, `${tag}: his answer holds (${JSON.stringify(want)})`);
      H.w.check((await count(H, '[data-rt-row="ok"]')) >= 1, `${tag}: his answer is kept in the table`);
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
const goalIs = async (H, g) => {
  await H.until((k) => window.__tunable.state().scene?.goal === k, g);
  await settled(H);
};
const oneLaunch = async (H, tag) => {
  H.w.check((await H.scene()).once === true, `${tag}: the last question is a one-launch one`);
  H.w.check((await H.state()).battery?.cells === 1, `${tag}: ONE launch for the key`);
};
const viewOf = (H) => H.page.locator('[data-rt-view]').first().getAttribute('data-rt-view');

// ───────────────────────── the round of measures: a quotient and its unit ─────────────────────────
async function tournee(H) {
  await inPool(H, 'tournée', 'find');
  /** Two measures: the first divided by the second; the unit whose button reads « uA/uB ». */
  const findOf = async () => {
    const n = (await H.scene()).nums;
    const v = n.a / n.b;
    H.w.check(Number.isInteger(v), `tournée: ${n.a} ÷ ${n.b} is whole`);
    const picks = await picksOf(H, 'unit');
    H.w.check(picks.length === 3, `tournée: three units offered (${picks.map((p) => p.text).join(' ')})`);
    const pick = (text) => picks.find((p) => p.text === text)?.v;
    return { n, v, unit: pick(`${n.uA}/${n.uB}`), flipped: pick(`${n.uB}/${n.uA}`) };
  };
  // —— no unit chosen: nothing is spent ——
  const s0 = await H.scene();
  const a0 = await findOf();
  await setHis(H, { v: a0.v }, ['type']);
  await nothingChosen(H, 'tournée', 'a unit');
  // —— WRONG first: another number, in the right unit — the pool plays HIS quantity ——
  const low = Math.max(1, a0.v - 3);
  await setHis(H, { v: low, unit: a0.unit }, ['keys', 'button']);
  await H.shot('tournée — another quotient');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'value', 'tournée: his quantity is not the measured one');
  H.w.check((await count(H, '[data-rt-his]')) === 1, 'tournée: where HIS quantity would lead is marked');
  H.w.check(/c’est(plus|moins)queles/.test(await say(H)), 'tournée: Zéro says only more or less than the measure');
  await missed(H, 'tournée (valeur)', s0.nums, 1, [`$${a0.v}$${a0.n.uA}/${a0.n.uB}`]);
  // —— WRONG again: the right number, the unit turned over ——
  const s1 = await H.scene();
  const a1 = await findOf();
  await setHis(H, { v: a1.v, unit: a1.flipped }, ['type', 'digit']);
  await launch(H);
  H.w.check((await H.scene()).run.why === 'unit', 'tournée: his unit is not the quotient’s');
  H.w.check(/cen’estpascequetuascalculé/.test(await say(H)), 'tournée: Zéro says what HIS unit would mean');
  await missed(H, 'tournée (unité)', s1.nums, 2);
  const views = new Set();
  await through(
    H,
    'tournée',
    0,
    async () => {
      const a = await findOf();
      views.add(await viewOf(H));
      return { v: a.v, unit: a.unit };
    },
    [
      ['type', 'button'],
      ['buttons', 'digit'],
      ['keys', 'keys'],
      ['type', 'button'],
    ],
    {
      before: 'tournée — a quotient and its unit',
      shown: async () => {
        H.w.check(/àchaque|pourchaque/.test(await say(H)), 'tournée: Zéro says what the quantity means for ONE unit');
      },
      after: 'tournée — the measure holds',
    },
  );
  H.w.check(views.size >= 2, `tournée: several quantities are measured (${[...views].join(' ')})`);
  await goalIs(H, 1);
  await oneLaunch(H, 'tournée');
  const last = await findOf();
  await setHis(H, { v: last.v, unit: last.unit }, ['type', 'button']);
  await H.shot('tournée — the one-launch measure');
  await H.press('Enter');
}

// ───────────────────────── the opening day: multiply, or divide ─────────────────────────
async function ouverture(H) {
  await inPool(H, 'ouverture', 'use');
  /** The quantity r (uA/uB) and one measure: in uB, he multiplies; in uA, he divides. */
  const measureFrom = async () => {
    const n = (await H.scene()).nums;
    const times = n.known === 'B';
    const v = times ? n.r * n.val : n.val / n.r;
    H.w.check(Number.isInteger(v), `ouverture: the answer is whole (${v})`);
    return { n, times, his: { op: times ? 0 : 1, v } };
  };
  // —— no operation chosen: nothing is spent ——
  const s0 = await H.scene();
  const a0 = await measureFrom();
  H.w.check(a0.times, 'ouverture: first, a duration is known');
  await setHis(H, { v: a0.his.v }, ['type']);
  await nothingChosen(H, 'ouverture', 'an operation');
  // —— WRONG first: the right operation, another number — his answer is planted, then the measure is played ——
  await setHis(H, { op: 0, v: Math.max(1, a0.his.v - 30) }, ['button', 'type']);
  await H.shot('ouverture — a prediction that is short');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'value', 'ouverture: the measure does not give his number');
  H.w.check((await count(H, '[data-rt-his]')) === 1, 'ouverture: HIS prediction is planted');
  H.w.check(/lamesureendonne(plus|moins)/.test(await say(H)), 'ouverture: Zéro says only more or less');
  H.w.check((await count(H, '[data-rt-read]')) === 0, 'ouverture: the measure itself is not written after a miss');
  await missed(H, 'ouverture (produit)', s0.nums, 1, [`$${a0.his.v}$`]);
  await through(
    H,
    'ouverture (produit)',
    0,
    async () => (await measureFrom()).his,
    [
      ['digit', 'type'],
      ['button', 'type'],
    ],
    {
      before: 'ouverture — a product',
      shown: async () => {
        H.w.check(/Lesunitésleconfirment/.test(await say(H)), 'ouverture: the units confirm his product');
      },
      after: 'ouverture — the prediction holds',
    },
  );
  await goalIs(H, 1);
  // —— a duration to find: WRONG first — he multiplies ——
  const s1 = await H.scene();
  const a1 = await measureFrom();
  H.w.check(!a1.times, 'ouverture: now a distance, a volume or a mass is known');
  await setHis(H, { op: 0, v: a1.his.v }, ['button', 'type']);
  await H.shot('ouverture — the other operation');
  await launch(H);
  const off = await H.scene();
  H.w.check(off.run.why === 'op', 'ouverture: his operation does not give the unit sought');
  H.w.check(off.frame === null || !off.frame.run, 'ouverture: nothing is played for an operation that does not fit');
  H.w.check(/leseraitpasen|neseraitpasen/.test(await say(H)), 'ouverture: Zéro says what unit HIS operation gives');
  await missed(H, 'ouverture (opération)', s1.nums, 2);
  // —— WRONG again: he divides, another number — the pool plays HIS duration ——
  const s2 = await H.scene();
  const a2 = await measureFrom();
  const short = Math.max(1, a2.his.v - 2);
  await setHis(H, { op: 1, v: short }, ['keys', 'type']);
  await launch(H);
  H.w.check((await H.scene()).run.why === 'value', 'ouverture: his duration does not reach what is wanted');
  H.w.check(/c’est(plus|moins)queles/.test(await say(H)), 'ouverture: Zéro says what HIS duration gives');
  await missed(H, 'ouverture (durée)', s2.nums, 3, [`$${a2.his.v}$${a2.n.uB}`]);
  const views = new Set();
  await through(
    H,
    'ouverture (quotient)',
    1,
    async () => {
      views.add(await viewOf(H));
      return (await measureFrom()).his;
    },
    [
      ['button', 'type'],
      ['digit', 'buttons'],
      ['keys', 'type'],
    ],
    {
      before: 'ouverture — a quotient',
      shown: async () => {
        H.w.check(/Lesunitésleconfirment/.test(await say(H)), 'ouverture: the units confirm his quotient');
      },
      after: 'ouverture — the duration holds',
    },
  );
  await goalIs(H, 2);
  await oneLaunch(H, 'ouverture');
  await setHis(H, (await measureFrom()).his, ['button', 'type']);
  await H.theme();
  await H.shot('ouverture — the one-launch prediction (dark)');
  await H.theme();
  await H.press('Enter');
}

// ───────────────────────── the board of units: the unit of a calculation ─────────────────────────
/** A unit is [tops, bottoms]: the product or the quotient of two units, what is on both sides struck out. */
const worked = (x, op, y) => {
  const tops = [...x[0], ...(op === '×' ? y[0] : y[1])];
  const bottoms = [...x[1], ...(op === '×' ? y[1] : y[0])];
  for (const u of [...tops]) {
    const at = bottoms.indexOf(u);
    if (at < 0) continue;
    bottoms.splice(at, 1);
    tops.splice(tops.indexOf(u), 1);
  }
  return [tops, bottoms];
};
const same = (a, b) => JSON.stringify(a.map((l) => [...l].sort())) === JSON.stringify(b.map((l) => [...l].sort()));
async function tableau(H) {
  await inPool(H, 'tableau', 'check');
  H.w.check((await count(H, '[data-rt-board="0"]')) === 1, 'tableau: the calculation is on the board, not worked');
  const unitOf = async () => {
    const n = (await H.scene()).nums;
    const unit = worked(n.x.u, n.op, n.y.u);
    const at = n.opts.map((o, i) => (same(o, unit) ? i : -1)).filter((i) => i >= 0);
    H.w.check(at.length === 1, `tableau: ONE unit offered is the result’s (${JSON.stringify(unit)})`);
    H.w.check((await picksOf(H, 'unit')).length === n.opts.length, 'tableau: every unit has its button');
    return { n, unit: at[0] };
  };
  await nothingChosen(H, 'tableau', 'a unit');
  // —— WRONG first: another unit — the board is not worked, the right unit is not shown ——
  const s0 = await H.scene();
  const a0 = await unitOf();
  await setHis(H, { unit: (a0.unit + 1) % a0.n.opts.length }, ['button']);
  await H.shot('tableau — a unit that does not fit');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'unit', 'tableau: his unit is not the result’s');
  H.w.check((await count(H, '[data-rt-board="0"]')) === 1, 'tableau: after a miss the board is NOT worked');
  H.w.check(/Cecalculnedonnepas/.test(await say(H)), 'tableau: Zéro says his unit is not the calculation’s');
  await missed(H, 'tableau', s0.nums, 1);
  const ops = new Set();
  await through(
    H,
    'tableau',
    0,
    async () => {
      const a = await unitOf();
      ops.add(a.n.op);
      return { unit: a.unit };
    },
    [['button'], ['digit'], ['keys'], ['button']],
    {
      before: 'tableau — the unit of a calculation',
      shown: async () => {
        H.w.check((await count(H, '[data-rt-board="2"]')) === 1, 'tableau: the board works the units to the end');
        H.w.check(/commedesnombres/.test(await say(H)), 'tableau: Zéro says the units are worked like numbers');
      },
      after: 'tableau — the units worked as fractions',
    },
  );
  H.w.check(ops.size === 2, `tableau: a product and a quotient are met (${[...ops].join(' ')})`);
  await goalIs(H, 1);
  await oneLaunch(H, 'tableau');
  await setHis(H, { unit: (await unitOf()).unit }, ['button']);
  await H.shot('tableau — the one-launch calculation');
  await H.press('Enter');
}

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/4e\/proportionnalite_fonctions\/(proportionnalite-4e|grandeurs-composees-4e)$/,
      questions: 6,
    }),
    'tournee-des-mesures': tournee,
    'jour-d-ouverture': ouverture,
    'tableau-des-unites': tableau,
  },
};
