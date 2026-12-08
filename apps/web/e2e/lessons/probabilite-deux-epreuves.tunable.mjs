// The places of `probabilite-deux-epreuves` in « Le monde réglable » (kind `pairs`, « La fête du collège »: the photo
// booth, the giant dice, the wheel of stars spun twice), played BY HAND by `e2e/tunable-world.mjs`. The walk reads what
// a student reads — the equal parts of the two experiments, the event named on the formula line — and computes every
// answer itself; it never reads the lesson's answers. In each place a WRONG answer first (the table plays it, tells no
// right number, deals another question), then the right ones through the student's ways: digits typed, ↑ ↓, the − +
// buttons; one launch at the end.
import { flat, launch, rest, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

/** The star of a wheel, as the stand's palette numbers it (rouge 0 … blanc 6, étoile 7). */
const STAR = 7;
const say = async (H) => flat((await H.state()).say);
const count = (H, sel) => H.page.locator(sel).count();

/** What stands in front of him: the equal parts of the first experiment, then of the second. */
const exps = (H) =>
  H.page.evaluate(() =>
    [...document.querySelectorAll('[data-pa-exp]')].map((e) =>
      [...e.querySelectorAll('[data-pa-face]')].map((f) => Number(f.dataset.paV)),
    ),
  );
/** How many pairs of parts a test keeps. */
const pairs = ([A, B], test) => {
  let k = 0;
  for (const x of A) for (const y of B) if (test(x, y)) k += 1;
  return k;
};
const totalOf = ([A, B]) => A.length * B.length;
/** The event ASKED on the formula line — its last « p(…) » — as a test on a pair of parts. */
const eventOf = async (H) => {
  const formula = String((await H.state()).formula);
  const named = [...formula.matchAll(/p\(((?:[^()]|\\text\{[^}]*\})*)\)/g)].pop()?.[1] ?? '';
  const v = Number(/(\d+)\s*$/.exec(named)?.[1]);
  const test = /\\geq/.test(named)
    ? (x, y) => x + y >= v
    : /\\leq/.test(named)
      ? (x, y) => x + y <= v
      : /somme/.test(named)
        ? (x, y) => x + y === v
        : /double/.test(named)
          ? (x, y) => x === y
          : /deux étoiles/.test(named)
            ? (x, y) => x === STAR && y === STAR
            : /aucune étoile/.test(named)
              ? (x, y) => x !== STAR && y !== STAR
              : /au moins une étoile/.test(named)
                ? (x, y) => x === STAR || y === STAR
                : null;
  H.w.check(Boolean(test), `the event is named on the formula line (${named})`);
  return test ?? (() => false);
};

async function focus(H, name) {
  for (let k = 0; k < 4; k += 1) {
    if ((await H.scene()).handle === name) return;
    await H.press('ArrowRight');
  }
}
/** Sets his handles to `want` (in this order), each by one of the student's ways. */
async function setHis(H, want, hows) {
  for (const [i, [name, v]] of Object.entries(want).entries()) {
    const now = (await H.scene()).his[name];
    if (v === now) continue;
    const how = hows[i % hows.length];
    if (how === 'buttons') {
      const label = v > now ? 'plus' : 'moins';
      for (let n = 0; n < Math.abs(v - now); n += 1)
        await H.click(`[data-pa-num="${name}"] button[aria-label="${label}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'keys') await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
    else await H.typeNumber(v);
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `pairs: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
async function inStand(H, tag, skin, sizes) {
  H.w.check(
    (await H.page.locator('.pa-root').getAttribute('data-pa-skin')) === skin,
    `${tag}: he is at the stand (${skin})`,
  );
  H.w.check(Boolean(await H.page.$('[data-pa-host]')), `${tag}: the stand's host is there`);
  H.w.check(
    Boolean(await H.page.$('.pa-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.pa-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter at the fair`,
  );
  const text = await H.page.locator('.pa-root').innerText();
  H.w.check(!/€|euro|prix|gagn|\blot\b/i.test(text), `${tag}: no money, nothing to win at the stand`);
  const E = await exps(H);
  H.w.check(E.length === 2, `${tag}: two experiments stand in front of him`);
  if (sizes)
    H.w.check(
      E[0].length === sizes[0] && E[1].length === sizes[1],
      `${tag}: the first question is the lesson's example (${E.map((e) => e.length).join(' × ')})`,
    );
  H.w.check((await count(H, '[data-pa-grid]')) === 1, `${tag}: ONE table, no tree`);
}
/** The filled cells of the table, as he sees them. */
const filled = (H) => count(H, '[data-pa-cell][data-pa-filled="1"]');
/** A miss: HIS answer was played on the table; nothing right is said; ANOTHER question is dealt. */
async function missed(H, name, before, misses, hidden = []) {
  const off = await say(H);
  const s = await H.scene();
  H.w.check(s.run.ok === false, `${name}: his announcement does not hold`);
  H.w.check(!/faux/i.test(off) && off.length > 20, `${name}: Zéro says what the table shows, never « faux »`);
  const line = flat((await H.state()).formula);
  for (const t of hidden)
    H.w.check(!off.includes(t) && !line.includes(t), `${name}: the right answer (${t}) is not told`);
  H.w.check((await count(H, '[data-pa-row="off"]')) >= 1, `${name}: his answer is kept, marked off`);
  await H.shot(`${name} — a wrong announcement played`, { now: true });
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
    const want = await answer(await exps(H));
    await setHis(H, want, hows[n % hows.length]);
    if (first) {
      first = false;
      if (before) await H.shot(before);
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, `${tag}: his announcement holds (${JSON.stringify(want)})`);
      H.w.check((await count(H, '[data-pa-row="ok"]')) >= 1, `${tag}: his answer is kept in the table`);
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

// ───────────────────────── the photo booth: the table of two wheels ─────────────────────────
async function photomaton(H) {
  await inStand(H, 'photomaton', 'costume', [3, 4]);
  H.w.check(
    !/double entrée|probabilité/i.test(`${(await H.state()).formula} ${(await H.state()).say}`),
    'photomaton: no new word before the table is drawn',
  );
  const lines = ([A, B]) => ({ r: A.length, c: B.length });
  // —— a WRONG table first: its lines and its columns swapped ——
  const s0 = await H.scene();
  const E0 = await exps(H);
  await setHis(H, { r: E0[1].length, c: E0[0].length }, ['type', 'type']);
  await H.shot('photomaton — lines and columns swapped');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'rows', 'photomaton: his lines are off');
  H.w.check(/unelignerestesansissue/.test(await say(H)), 'photomaton: a line of his is left without a hat');
  H.w.check((await filled(H)) === 0, 'photomaton: no cell is written in a table that does not hold');
  await missed(H, 'photomaton', s0.nums, 1);
  await through(
    H,
    'photomaton',
    0,
    lines,
    [
      ['type', 'type'],
      ['buttons', 'keys'],
      ['keys', 'buttons'],
    ],
    {
      before: 'photomaton — lines and columns announced',
      shown: async (want) => {
        const grid = H.page.locator('[data-pa-grid]');
        H.w.check(
          Number(await grid.getAttribute('data-pa-rows')) === want.r &&
            Number(await grid.getAttribute('data-pa-cols')) === want.c,
          'photomaton: the table has his lines and his columns',
        );
        H.w.check((await filled(H)) === want.r * want.c, 'photomaton: every cell holds a costume');
        H.w.check(/chaquecasedutableauestuneissue/.test(await say(H)), 'photomaton: a cell is an outcome');
      },
      after: 'photomaton — the table of all the costumes',
    },
  );
  // —— its cells: lines and columns ADDED first ——
  await goalIs(H, 1);
  const s1 = await H.scene();
  const E1 = await exps(H);
  await setHis(H, { n: E1[0].length + E1[1].length }, ['type']);
  await H.shot('photomaton — lines and columns added');
  await launch(H);
  H.w.check(/ilrestedescasesàcompter/.test(await say(H)), 'photomaton: cells are left to count');
  await missed(H, 'photomaton (cells)', s1.nums, 2, [`$${totalOf(E1)}$`, `=${totalOf(E1)}`]);
  await through(H, 'photomaton (cells)', 1, (E) => ({ n: totalOf(E) }), [['type'], ['keys'], ['buttons']], {
    before: 'photomaton — the number of outcomes announced',
    shown: async (want) => {
      H.w.check((await count(H, '[data-pa-count]')) === want.n, 'photomaton: every cell is numbered');
      H.w.check(/autantdechances/.test(await say(H)), 'photomaton: the cells have the same chances');
    },
    after: 'photomaton — every cell counted',
  });
  // —— one launch: the name « tableau à double entrée » ——
  await goalIs(H, 2);
  await oneLaunch(H, 'photomaton');
  H.w.check(/tableauàdoubleentrée/.test(await say(H)), 'photomaton: the table is given its name');
  const E2 = await exps(H);
  await setHis(H, { ...lines(E2), n: totalOf(E2) }, ['type', 'type', 'type']);
  await H.shot('photomaton — the one-launch table');
  await H.press('Enter');
}

// ───────────────────────── the giant dice: favourable cells over all the cells ─────────────────────────
async function des(H) {
  await inStand(H, 'dés', 'discs', [6, 6]);
  H.w.check((await filled(H)) === 36, 'dés: the table of the two dice is drawn, its 36 cells written');
  const right = async (E) => ({ a: pairs(E, await eventOf(H)), n: totalOf(E) });
  // —— a WRONG probability first: one sum among the eleven sums ——
  const s0 = await H.scene();
  const r0 = await right(await exps(H));
  await setHis(H, { a: 1, n: 11 }, ['type', 'type']);
  await H.shot('dés — one sum among eleven');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'fav', 'dés: his favourable cells are off');
  H.w.check(/ilenresteàcocher/.test(await say(H)), 'dés: favourable cells are left');
  H.w.check((await count(H, '[data-pa-cell][data-pa-state="ticked"]')) === 1, 'dés: HIS one cell is ticked');
  await missed(H, 'dés', s0.nums, 1, [`\\dfrac{${r0.a}}{${r0.n}}`]);
  await through(
    H,
    'dés',
    0,
    right,
    [
      ['type', 'type'],
      ['buttons', 'type'],
      ['keys', 'type'],
    ],
    {
      before: 'dés — favourable cells and all the cells announced',
      shown: async (want) => {
        H.w.check(
          (await count(H, '[data-pa-cell][data-pa-state="ticked"]')) === want.a,
          'dés: the favourable cells are ticked',
        );
        H.w.check((await count(H, '[data-pa-count]')) === want.n, 'dés: every cell is numbered');
        H.w.check(
          (await say(H)).includes(`\\dfrac{${want.a}}{${want.n}}`),
          'dés: the probability is written as a fraction',
        );
      },
      after: 'dés — the cells of the sum ticked, all the cells counted',
    },
  );
  // —— several sums: the cells counted by ADDING first ——
  await goalIs(H, 1);
  const s1 = await H.scene();
  const r1 = await right(await exps(H));
  await setHis(H, { a: r1.a, n: 12 }, ['type', 'type']);
  await H.shot('dés — the cells counted by adding');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'total', 'dés: only his number of cells is off');
  H.w.check(/Tescasesfavorablestiennent/.test(await say(H)), 'dés: his favourable cells are acknowledged');
  await missed(H, 'dés (several sums)', s1.nums, 2, [`{${r1.n}}`]);
  await through(
    H,
    'dés (several sums)',
    1,
    right,
    [
      ['type', 'type'],
      ['keys', 'type'],
    ],
    {
      before: 'dés — an event of several sums announced',
      after: 'dés — the cells of several sums ticked',
    },
  );
  // —— one launch ——
  await goalIs(H, 2);
  await oneLaunch(H, 'dés');
  await setHis(H, await right(await exps(H)), ['type', 'type']);
  await H.theme();
  await H.shot('dés — the one-launch throw (dark)');
  await H.theme();
  await H.press('Enter');
}

// ───────────────────────── the wheel of stars spun twice: at least one star ─────────────────────────
async function lancers(H) {
  await inStand(H, 'lancers', 'discs', [4, 4]);
  const E00 = await exps(H);
  H.w.check(JSON.stringify(E00[0]) === JSON.stringify(E00[1]), 'lancers: the same wheel, spun twice');
  const right = async (E) => ({ a: pairs(E, await eventOf(H)), n: totalOf(E) });
  // —— a WRONG probability first: one cell too many ——
  const s0 = await H.scene();
  const r0 = await right(E00);
  await setHis(H, { a: r0.a + 1, n: r0.n }, ['type', 'type']);
  await H.shot('lancers — one favourable cell too many');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'fav', 'lancers: his favourable cells are off');
  H.w.check(/Touteslescasesfavorablessontcochéesavant/.test(await say(H)), 'lancers: the cells run out first');
  await missed(H, 'lancers', s0.nums, 1, [`\\dfrac{${r0.a}}{${r0.n}}`]);
  await through(
    H,
    'lancers',
    0,
    right,
    [
      ['type', 'type'],
      ['buttons', 'type'],
    ],
    {
      before: 'lancers — favourable cells and all the cells announced',
      shown: async (want) => {
        H.w.check(
          (await count(H, '[data-pa-cell][data-pa-state="ticked"]')) === want.a,
          'lancers: the favourable cells are ticked',
        );
      },
      after: 'lancers — the cells of the event ticked',
    },
  );
  // —— at least one star: the cells of ONE star only announced first ——
  await goalIs(H, 1);
  const never = (E) => pairs(E, (x, y) => x !== STAR && y !== STAR);
  const s1 = await H.scene();
  const E1 = await exps(H);
  const r1 = await right(E1);
  H.w.check(r1.a + never(E1) === r1.n, 'lancers: the event and « no star » share the table');
  H.w.check(
    flat((await H.state()).formula).includes(`\\dfrac{${never(E1)}}{${r1.n}}`),
    'lancers: the probability of « no star » is given on the formula line',
  );
  H.w.check(/contraire/.test(await say(H)), 'lancers: the contrary event is named');
  const both = pairs(E1, (x, y) => x === STAR && y === STAR);
  await setHis(H, { a: r1.a - both, n: r1.n }, ['type', 'type']);
  await H.shot('lancers — the cell of two stars forgotten');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'rest', 'lancers: his numerator is off');
  H.w.check(
    (await count(H, '[data-pa-cell][data-pa-state="shade"]')) === never(E1),
    'lancers: the cells of « no star » are greyed',
  );
  H.w.check(/necouvrentpastoutlerestedutableau/.test(await say(H)), 'lancers: his cells do not cover the rest');
  await missed(H, 'lancers (at least one)', s1.nums, 2, [`\\dfrac{${r1.a}}{${r1.n}}`, `=${r1.a}$`]);
  await through(
    H,
    'lancers (at least one)',
    1,
    right,
    [
      ['type', 'type'],
      ['keys', 'type'],
    ],
    {
      before: 'lancers — at least one star announced',
      shown: async (want) => {
        H.w.check(
          (await count(H, '[data-pa-cell][data-pa-state="his"]')) === want.a,
          'lancers: HIS cells fill what « no star » left',
        );
        H.w.check(
          (await count(H, '[data-pa-cell][data-pa-state="shade"]')) === want.n - want.a,
          'lancers: the other cells are greyed',
        );
        H.w.check(
          (await say(H)).includes(`1-\\dfrac{${want.n - want.a}}{${want.n}}`),
          'lancers: the probability is 1 minus the one of « no star »',
        );
      },
      after: 'lancers — « no star » greyed, the rest is his',
    },
  );
  // —— one launch ——
  await goalIs(H, 2);
  await oneLaunch(H, 'lancers');
  await setHis(H, await right(await exps(H)), ['type', 'type']);
  await H.theme();
  await H.shot('lancers — the one-launch wheel (dark)');
  await H.theme();
  await H.press('Enter');
}

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/(4e\/donnees_probabilites\/probabilites-4e|6e\/donnees_proportionnalite\/tableaux|4e\/nombres_calculs\/nombres-rationnels-4e)$/,
      questions: 6,
    }),
    photomaton,
    'des-geants': des,
    'deux-lancers': lancers,
  },
};
