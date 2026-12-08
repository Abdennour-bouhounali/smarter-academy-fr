// The places of `frequence-et-probabilite` in « Le monde réglable » (kind `trials`, « La fête du collège »: the maths
// club's spreadsheet, the automatic thrower, the mystery dice), played BY HAND by `e2e/tunable-world.mjs`. The walk reads
// what a student reads — the experiment on its post, the machine's counter, the bars of the counts — and computes every
// answer itself; it never reads the lesson's answers. In each place a WRONG answer first (the stand plays it, tells no
// right number, deals another question), then the right ones through the student's ways: digits typed, ↑ ↓, the − +
// buttons, the two word buttons; one launch at the end.
import { flat, launch, rest, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

const say = async (H) => flat((await H.state()).say);
const count = (H, sel) => H.page.locator(sel).count();

/** The experiment on its post: its look, its equal parts, how many of them carry the colour. */
const exp = (H) =>
  H.page.evaluate(() => {
    const e = document.querySelector('[data-tr-exp]');
    return { look: e.dataset.trExp, n: Number(e.dataset.trN), k: Number(e.dataset.trK || 0) };
  });
/** The machine's counter: the throws, and the times the event came. */
const counter = (H) =>
  H.page.evaluate(() => {
    const c = document.querySelector('[data-tr-counter]');
    return { total: Number(c.dataset.trTotal), hits: Number(c.dataset.trHits) };
  });
/** The bars he sees: one count per face ('' while they are not drawn). */
const bars = (H) =>
  H.page.evaluate(() => [...document.querySelectorAll('[data-tr-bar]')].map((b) => b.dataset.trCount));
const view = (H) => H.page.locator('.tr-root').getAttribute('data-tr-view');
/** Do counts stay close to their expected one — every face within a fifth of it? */
const fits = (c) => {
  const e = c.reduce((t, v) => t + v, 0) / c.length;
  return c.every((v) => Math.abs(v - e) <= 0.2 * e);
};

async function focus(H, name) {
  for (let k = 0; k < 4; k += 1) {
    if ((await H.scene()).handle === name) return;
    await H.press('ArrowRight');
  }
}
/** Sets his handles to `want` (in this order), each by one of the student's ways; his word by its button. */
async function setHis(H, want, hows) {
  for (const [i, [name, v]] of Object.entries(want).entries()) {
    const now = (await H.scene()).his[name];
    if (v === now) continue;
    if (name === 'w') {
      await H.click(`[data-tr-pick="${v}"]`);
      continue;
    }
    const how = hows[i % hows.length];
    if (how === 'buttons') {
      const label = v > now ? 'plus' : 'moins';
      for (let n = 0; n < Math.abs(v - now); n += 1)
        await H.click(`[data-tr-num="${name}"] button[aria-label="${label}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'keys') await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
    else await H.typeNumber(v);
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `trials: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
async function inStand(H, tag, kind, shows) {
  H.w.check(
    (await H.page.locator('.tr-root').getAttribute('data-tr-goal')) === kind,
    `${tag}: he is at the stand (${kind})`,
  );
  H.w.check((await view(H)) === shows, `${tag}: the board shows the ${shows}`);
  H.w.check(Boolean(await H.page.$('[data-tr-host]')), `${tag}: the stand's host is there`);
  H.w.check(
    Boolean(await H.page.$('.tr-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.tr-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter at the fair`,
  );
  const text = await H.page.locator('.tr-root').innerText();
  H.w.check(!/€|euro|prix|gagn|\blot\b/i.test(text), `${tag}: no money, nothing to win at the stand`);
  H.w.check((await count(H, '[data-tr-exp]')) === 1, `${tag}: ONE experiment stands on its post`);
}
/** A miss: HIS answer was played at the stand; nothing right is said; ANOTHER question is dealt. */
async function missed(H, name, before, misses, hidden = []) {
  const off = await say(H);
  const s = await H.scene();
  H.w.check(s.run.ok === false, `${name}: his announcement does not hold`);
  H.w.check(!/faux/i.test(off) && off.length > 20, `${name}: Zéro says what the stand shows, never « faux »`);
  const line = flat((await H.state()).formula);
  for (const t of hidden)
    H.w.check(!off.includes(t) && !line.includes(t), `${name}: the right answer (${t}) is not told`);
  H.w.check((await count(H, '[data-tr-row="off"]')) >= 1, `${name}: his answer is kept, marked off`);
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
    const want = await answer();
    await setHis(H, want, hows[n % hows.length]);
    if (first) {
      first = false;
      if (before) await H.shot(before);
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, `${tag}: his announcement holds (${JSON.stringify(want)})`);
      H.w.check((await count(H, '[data-tr-row="ok"]')) >= 1, `${tag}: his answer is kept in the table`);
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

// ───────────────────────── the club's spreadsheet: simulating a game ─────────────────────────
async function tableur(H) {
  await inStand(H, 'tableur', 'bounds', 'sheet');
  const X0 = await exp(H);
  H.w.check(X0.look === 'die' && X0.n === 6, 'tableur: the first game is the die of the lesson’s example');
  H.w.check(
    /ALEA\.ENTRE\.BORNES/.test(await H.page.locator('[data-tr-formula]').textContent()),
    'tableur: the spreadsheet’s formula is on the board',
  );
  H.w.check(
    !/simuler/i.test(`${(await H.state()).say}`),
    'tableur: the word « simuler » is not said before the experience',
  );
  // —— WRONG bounds first: from 0 ——
  const s0 = await H.scene();
  await setHis(H, { lo: 0, hi: X0.n }, ['type', 'type']);
  await H.shot('tableur — bounds from 0');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'low', 'tableur: his lower bound is off');
  H.w.check(/aucunefaceneportecenombre/.test(await say(H)), 'tableur: his formula can give a number no face carries');
  H.w.check(
    (await count(H, '[data-tr-his][data-tr-state="off"]')) === 1,
    'tableur: HIS number 0 is shown without a face',
  );
  H.w.check(
    (await count(H, '[data-tr-draw]:not([data-tr-draw=""])')) === 0,
    'tableur: no cell is filled by a formula that does not hold',
  );
  await missed(H, 'tableur', s0.nums, 1);
  await through(
    H,
    'tableur',
    0,
    async () => ({ lo: 1, hi: (await exp(H)).n }),
    [
      ['buttons', 'type'],
      ['keys', 'keys'],
      ['type', 'buttons'],
    ],
    {
      before: 'tableur — the two bounds announced',
      shown: async (want) => {
        H.w.check(
          (await count(H, '[data-tr-his][data-tr-state="in"]')) === want.hi,
          'tableur: each number of his formula stands under a face',
        );
        const drawn = await H.page.evaluate(() =>
          [...document.querySelectorAll('[data-tr-draw]')].map((d) => Number(d.dataset.trDraw)),
        );
        H.w.check(
          drawn.length === 10 && drawn.every((v) => v >= 1 && v <= want.hi),
          `tableur: ten cells are filled with numbers of his formula (${drawn.join(' ')})`,
        );
        H.w.check(/autantdechances/.test(await say(H)), 'tableur: the numbers have the same chances as the faces');
      },
      after: 'tableur — ten draws of the formula',
    },
  );
  // —— a wheel of colours: the OTHER parts only counted first ——
  await goalIs(H, 1);
  const s1 = await H.scene();
  const X1 = await exp(H);
  H.w.check(X1.look === 'wheel' && X1.k >= 1, 'tableur: a wheel of colours, no number on it');
  await setHis(H, { n: X1.n - X1.k, k: X1.k }, ['type', 'type']);
  await H.shot('tableur — too few numbers for the wheel');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'parts', 'tableur: his number of numbers is off');
  H.w.check(/despartsdelarouenesortiraientjamais/.test(await say(H)), 'tableur: parts of the wheel would never come');
  await missed(H, 'tableur (colour)', s1.nums, 2, [`\\dfrac{${X1.k}}{${X1.n}}`]);
  await through(
    H,
    'tableur (colour)',
    1,
    async () => {
      const X = await exp(H);
      return { n: X.n, k: X.k };
    },
    [
      ['type', 'type'],
      ['keys', 'buttons'],
    ],
    {
      before: 'tableur — the numbers of a wheel announced',
      shown: async (want) => {
        H.w.check(
          (await count(H, '[data-tr-his][data-tr-tint="1"]')) === want.k,
          'tableur: as many numbers are tinted as the wheel has parts of the colour',
        );
        H.w.check(
          (await say(H)).includes(`\\dfrac{${want.k}}{${want.n}}`),
          'tableur: the simulation has the probability of the wheel',
        );
      },
      after: 'tableur — the numbers that stand for the colour',
    },
  );
  // —— one launch, in a programme: the word « simuler » ——
  await goalIs(H, 2);
  await oneLaunch(H, 'tableur');
  H.w.check(/Tuviensde\*?simuler/.test(await say(H)), 'tableur: the experience is given its name');
  H.w.check(
    /nombre aléatoire entre/.test(await H.page.locator('[data-tr-formula]').textContent()),
    'tableur: the programme’s block is on the board',
  );
  const X2 = await exp(H);
  await setHis(H, { n: X2.n, k: X2.k }, ['type', 'type']);
  await H.shot('tableur — the one-launch programme');
  await H.press('Enter');
}

// ───────────────────────── the automatic thrower: the frequency settles ─────────────────────────
async function lanceur(H) {
  await inStand(H, 'lanceur', 'point', 'curve');
  const X0 = await exp(H);
  H.w.check(X0.look === 'coin', 'lanceur: the machine throws a coin');
  const freq = async () => {
    const c = await counter(H);
    return { f: (100 * c.hits) / c.total };
  };
  // —— the COUNT taken for the frequency first ——
  const s0 = await H.scene();
  const c0 = await counter(H);
  H.w.check(c0.total === 10, 'lanceur: the series is first read after ten throws');
  const r0 = (await freq()).f;
  await setHis(H, { f: c0.hits }, ['type']);
  await H.shot('lanceur — the count taken for the frequency');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'freq', 'lanceur: his frequency is off');
  H.w.check(/cen’estpascequ’affichelecompteur/.test(await say(H)), 'lanceur: his percentage is turned into a count');
  await missed(H, 'lanceur', s0.nums, 1, [`${r0}\\,\\%`]);
  H.w.check((await counter(H)).total > c0.total, 'lanceur: the machine went on throwing — the series is read later');
  await through(H, 'lanceur', 0, freq, [['type'], ['keys'], ['type'], ['buttons']], {
    before: 'lanceur — a frequency announced',
    shown: async (want) => {
      H.w.check(
        (await count(H, `[data-tr-dot][data-tr-f="${want.f}"]`)) >= 1,
        'lanceur: his point is put on the chart',
      );
      H.w.check((await say(H)).includes(`${want.f}\\,\\%`), 'lanceur: the frequency is written as a quotient');
    },
    after: 'lanceur — his point on the chart',
  });
  // —— where a wheel settles: « one chance out of two » first ——
  await goalIs(H, 1);
  H.w.check((await count(H, '[data-tr-chart="curve"]')) === 1, 'lanceur: the chart of the long series is on the board');
  const s1 = await H.scene();
  const X1 = await exp(H);
  const p1 = (100 * X1.k) / X1.n;
  H.w.check(X1.look === 'wheel' && p1 !== 50, 'lanceur: a wheel whose colour has not one chance out of two');
  H.w.check((await counter(H)).total === 1000, 'lanceur: a thousand throws are announced');
  await setHis(H, { f: 50 }, ['type']);
  await H.shot('lanceur — the line at one chance out of two');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'level', 'lanceur: his level is off');
  H.w.check(
    Number(await H.page.locator('[data-tr-curve]').getAttribute('data-tr-upto')) === 1000,
    'lanceur: the thousand throws are drawn over HIS line',
  );
  H.w.check(/s’installeau-dess(o)?usdetaligne/.test(await say(H)), 'lanceur: the curve settles away from his line');
  await missed(H, 'lanceur (level)', s1.nums, 2, [`${p1}\\,\\%`]);
  await through(
    H,
    'lanceur (level)',
    1,
    async () => {
      const X = await exp(H);
      return { f: (100 * X.k) / X.n };
    },
    [['type'], ['type']],
    {
      before: 'lanceur — where the frequency will settle',
      shown: async (want) => {
        H.w.check(
          Number(await H.page.locator('[data-tr-line]').getAttribute('data-tr-v')) === want.f,
          'lanceur: his line is laid across the chart',
        );
        H.w.check(/sestabiliseautourde/.test(await say(H)), 'lanceur: the frequency settles around the probability');
      },
      after: 'lanceur — the curve settles on his line',
    },
  );
  // —— one launch ——
  await goalIs(H, 2);
  await oneLaunch(H, 'lanceur');
  const X2 = await exp(H);
  await setHis(H, { f: (100 * X2.k) / X2.n }, ['type']);
  await H.theme();
  await H.shot('lanceur — the one-launch wheel (dark)');
  await H.theme();
  await H.press('Enter');
}

// ───────────────────────── the mystery dice: judging a model ─────────────────────────
async function mystere(H) {
  await inStand(H, 'mystère', 'expect', 'bars');
  const each = async () => {
    const X = await exp(H);
    return { e: (await counter(H)).total / X.n };
  };
  H.w.check(
    (await bars(H)).every((c) => c === ''),
    'mystère: the counts of a balanced game are not shown before he announces',
  );
  // —— the number of FACES taken for the expected count first ——
  const s0 = await H.scene();
  const X0 = await exp(H);
  const r0 = (await each()).e;
  await setHis(H, { e: X0.n }, ['type']);
  await H.shot('mystère — the faces taken for the expected count');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'expect', 'mystère: his expected count is off');
  H.w.check(/celaferait/.test(await say(H)), 'mystère: his count is multiplied by the faces');
  await missed(H, 'mystère', s0.nums, 1, [`$${r0}$`, `=${r0}`]);
  await through(H, 'mystère', 0, each, [['type'], ['type']], {
    before: 'mystère — the expected count announced',
    shown: async (want) => {
      const seen = (await bars(H)).map(Number);
      H.w.check(seen.length === (await exp(H)).n && seen.every((c) => c > 0), 'mystère: one bar per face');
      H.w.check(
        seen.some((c) => c !== want.e) && fits(seen),
        `mystère: the bars turn around his line without sitting on it (${seen.join(' ')})`,
      );
      H.w.check(/autourde/.test(await say(H)), 'mystère: « around », never exactly');
    },
    after: 'mystère — the bars of a balanced game around his line',
  });
  // —— observed counts: his word on the model ——
  await goalIs(H, 1);
  H.w.check((await H.page.locator('.tr-root').getAttribute('data-tr-goal')) === 'judge', 'mystère: counts to judge');
  const judge = async () => {
    const c = (await bars(H)).map(Number);
    return { e: c.reduce((t, v) => t + v, 0) / c.length, w: fits(c) ? 1 : 0 };
  };
  H.w.check(
    (await bars(H)).every((c) => Number(c) > 0),
    'mystère: the observed counts are on the board',
  );
  H.w.check((await count(H, '[data-tr-pick]')) === 2, 'mystère: two words to choose from');
  // nothing is played without his word
  const s1 = await H.scene();
  const r1 = await judge();
  await setHis(H, { e: r1.e }, ['type']);
  await H.pull();
  H.w.check((await H.scene()).run === null, 'mystère: nothing is played without his word');
  H.w.check(/Disd’abordcequetuenpenses/.test(await say(H)), 'mystère: Zéro asks for his word');
  // —— the WRONG word first: small gaps taken for a biased die ——
  H.w.check(r1.w === 1, 'mystère: the first counts fit the model');
  await setHis(H, { e: r1.e, w: 0 }, ['type']);
  await H.shot('mystère — small gaps taken for a biased die');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'word', 'mystère: only his word is off');
  H.w.check((await count(H, '[data-tr-band]')) === 1, 'mystère: the band is laid around the expected count');
  H.w.check((await count(H, '[data-tr-bar][data-tr-state="far"]')) === 0, 'mystère: no bar leaves the band');
  H.w.check(/Riennecontreditlemodèle/.test(await say(H)), 'mystère: small gaps are chance');
  await missed(H, 'mystère (model)', s1.nums, 2);
  await through(H, 'mystère (model)', 1, judge, [['type'], ['type'], ['type']], {
    before: 'mystère — the expected count and his word',
    shown: async (want) => {
      H.w.check(want.w === 0, 'mystère: these counts do not fit');
      H.w.check(
        (await count(H, '[data-tr-bar][data-tr-state="far"]')) === 1,
        'mystère: ONE bar leaves the band, flagged',
      );
      H.w.check(/Lemodèlenetientpas/.test(await say(H)), 'mystère: the model does not hold');
    },
    after: 'mystère — one face far from the band',
  });
  // —— one launch ——
  await goalIs(H, 2);
  await oneLaunch(H, 'mystère');
  await setHis(H, await judge(), ['type']);
  await H.theme();
  await H.shot('mystère — the one-launch judgement (dark)');
  await H.theme();
  await H.press('Enter');
}

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/(4e\/donnees_probabilites\/(statistiques|probabilites)-4e|5e\/nombres_calculs\/nombres-rationnels-5e)$/,
      questions: 6,
    }),
    'tableur-du-club': tableur,
    'lanceur-automatique': lanceur,
    'de-mystere': mystere,
  },
};
