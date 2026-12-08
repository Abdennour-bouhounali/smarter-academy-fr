// The places of `volume-boule-et-assemblages` in « Le monde réglable » (kind `solid`, « Le centre aquatique »: the
// ball tank, the float store, the buoy workshop, the quay of the markers), played BY HAND by `e2e/tunable-world.mjs`.
// The walk reads what a student reads — the solid of the question and its lengths, the calculator's display — and
// computes every volume itself with its own formulas; it never reads the lesson's answers. In each place a WRONG
// answer first (the pool plays it, tells no right answer, deals another question), then the right ones through the
// student's ways: the buttons, digits typed, the digit of a word's rank, ↑ ↓; one launch at the end.
import { flat, launch, rest, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

const PI = Math.PI;
const say = async (H) => flat((await H.state()).say);
const count = (H, sel) => H.page.locator(sel).count();
/** The names offered in the workshop, in the order of their buttons. */
const SHAPES = ['ball', 'half', 'cyl', 'cone', 'box', 'pyr'];
/** The number in front of π of a round piece — or its plain volume, for a box and a pyramid. */
const volume = (p) => {
  if (p.s === 'ball') return (4 * p.r ** 3) / 3;
  if (p.s === 'half') return (2 * p.r ** 3) / 3;
  if (p.s === 'cyl') return p.r * p.r * p.h;
  if (p.s === 'cone') return (p.r * p.r * p.h) / 3;
  if (p.s === 'box') return p.a * p.b * p.h;
  return (p.a * p.b * p.h) / 3;
};
const litres = (v) => String(Number(v.toFixed(1))).replace('.', ',');
/** A handle that is a word he chooses. */
const isWord = (name) => ['coef', 'exp', 'base', 'op'].includes(name) || /^p\d$/.test(name);

async function focus(H, name) {
  for (let k = 0; k < 4; k += 1) {
    if ((await H.scene()).handle === name) return;
    await H.press('ArrowRight');
  }
}
/**
 * Sets his handles to `want` (in this order), each by one of the student's ways. A WORD: its 'button', the 'digit'
 * of its rank, or ↑ ('keys'). A NUMBER: digits typed ('type'), ↑ ↓ ('keys'), the − + 'buttons' (and ± 10).
 */
async function setHis(H, want, hows) {
  for (const [i, [name, v]] of Object.entries(want).entries()) {
    const now = (await H.scene()).his[name];
    if (v === now) continue;
    const how = hows[i % hows.length];
    if (isWord(name)) {
      if (/^p\d$/.test(name) && how === 'button') await H.click(`[data-so-chip="${name}"]`);
      if (how === 'button') {
        await H.click(`[data-so-num="${name}"] [data-so-pick="${v}"]`);
        continue;
      }
      await focus(H, name);
      const list = await H.page.$$eval(`[data-so-num="${name}"] [data-so-pick]`, (b) =>
        b.map((x) => Number(x.dataset.soPick)),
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
      const up = v > now;
      const gap = Math.abs(v - now);
      const big = await count(H, `[data-so-num="${name}"] button[aria-label="plus 10"]`);
      const tens = big ? Math.floor(gap / 10) : 0;
      for (let k = 0; k < tens; k += 1)
        await H.click(`[data-so-num="${name}"] button[aria-label="${up ? 'plus 10' : 'moins 10'}"]`);
      for (let k = 0; k < gap - 10 * tens; k += 1)
        await H.click(`[data-so-num="${name}"] button[aria-label="${up ? 'plus' : 'moins'}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'keys') await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
    else await H.typeNumber(v);
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `solid: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
async function inPool(H, tag, kind) {
  const root = H.page.locator('.so-root');
  H.w.check((await root.getAttribute('data-so-goal')) === kind, `${tag}: he is in the pool's room (${kind})`);
  H.w.check(Boolean(await H.page.$('[data-so-host]')), `${tag}: the room's host is there`);
  H.w.check(
    Boolean(await H.page.$('.so-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.so-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter by the pool`,
  );
  H.w.check(!/€|euro|prix|gagn/i.test(await root.innerText()), `${tag}: no money in the pool`);
  H.w.check((await count(H, '[data-so-solid]')) === 1, `${tag}: a solid hangs in the room`);
}
/** A miss: HIS answer was played; nothing right is said or written; ANOTHER question is dealt. */
async function missed(H, name, before, misses, hidden = []) {
  const off = await say(H);
  const s = await H.scene();
  H.w.check(s.run.ok === false, `${name}: his answer does not hold`);
  H.w.check(!/faux/i.test(off) && off.length > 20, `${name}: Zéro says what the pool shows, never « faux »`);
  const line = flat((await H.state()).formula);
  const rows = flat((await H.scene()).rows.join(' '));
  for (const t of hidden)
    H.w.check(
      !off.includes(t) && !line.includes(t) && !rows.includes(t),
      `${name}: the right answer (${t}) is not told`,
    );
  H.w.check((await count(H, '[data-so-read]')) === 0, `${name}: the jar's volume is not written after a miss`);
  H.w.check(
    (await count(H, '[data-so-jar]')) === 0 || (await count(H, '[data-so-jar] .so-grad__text')) === 1,
    `${name}: after a miss the jar's marks carry no number`,
  );
  H.w.check((await count(H, '[data-so-row="off"]')) >= 1, `${name}: his answer is kept, marked off`);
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
      H.w.check((await count(H, '[data-so-row="ok"]')) >= 1, `${tag}: his answer is kept in the table`);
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
/** What the jar reads, in litres. */
const jarRead = (H) => H.page.locator('[data-so-read]').first().getAttribute('data-so-read');

// ───────────────────────── the ball tank: measure, then ONE formula ─────────────────────────
/** The buttons of the formula: 4/3 is the fourth number, the cube the second power. */
const BALL = { coef: 3, exp: 1 };
async function bac(H) {
  await inPool(H, 'bac', 'dip');
  H.w.check(
    (await count(H, '[data-so-basin]')) === 1 && (await count(H, '[data-so-jar]')) === 1,
    'bac: a basin, a jar',
  );
  // —— three balls measured: the jar reads what the walk computes ——
  const dip = async (r, how, shot) => {
    await setHis(H, { r }, [how]);
    if (shot) await H.shot('bac — a radius set');
    await launch(H);
    const s = await H.scene();
    H.w.check(s.run.ok === true && s.frame?.down === true, `bac: the ball of radius ${r} is in the water`);
    const read = await jarRead(H);
    H.w.check(read === litres((4 / 3) * PI * r ** 3), `bac: the jar reads the volume the walk computes (${read} L)`);
    H.w.check((await say(H)).includes(`${r}^3`), 'bac: Zéro compares the volume with the cube of the radius');
    if (shot) await H.shot('bac — the water pushed out is in the jar', { now: true });
    await rest(H);
  };
  await dip(3, 'buttons', true);
  // the same radius again: nothing is spent, nothing is counted
  const cells = (await H.state()).battery?.cells;
  await H.press('Enter');
  await H.page.waitForTimeout(300);
  H.w.check((await H.state()).battery?.cells === cells, 'bac: a radius already measured spends no launch');
  H.w.check(/déjàplongé/.test(await say(H)), 'bac: Zéro says this radius was measured');
  H.w.check((await H.scene()).served === 1, 'bac: a repeated radius is not counted');
  await dip(2, 'keys', false);
  await dip(5, 'type', false);
  await goalIs(H, 1);
  // —— the formula: WRONG first — the square of the radius ——
  H.w.check((await H.page.locator('.so-root').getAttribute('data-so-goal')) === 'law', 'bac: now the formula');
  H.w.check((await count(H, '[data-so-num="coef"] [data-so-pick]')) === 6, 'bac: six numbers offered before π');
  const s0 = await H.scene();
  const right0 = litres((4 / 3) * PI * s0.nums.r ** 3);
  await setHis(H, { coef: BALL.coef, exp: 0 }, ['button']);
  await H.shot('bac — a formula with the square');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'value', 'bac: his formula announces another volume');
  H.w.check((await count(H, '[data-so-his]')) === 1, 'bac: HIS volume is marked on the jar');
  H.w.check(/l’éprouvetteenreçoit(plus|moins)/.test(await say(H)), 'bac: Zéro says only more or less');
  await missed(H, 'bac (formule)', s0.nums, 1, [right0]);
  await through(H, 'bac (formule)', 1, async () => BALL, [['button'], ['digit'], ['keys']], {
    before: 'bac — four thirds, π, the cube',
    shown: async () => {
      const r = (await H.scene()).nums.r;
      H.w.check((await count(H, '[data-so-calc]')) === 1, 'bac: the calculator shows his calculation');
      const read = await jarRead(H);
      H.w.check(read === litres((4 / 3) * PI * r ** 3), `bac: the jar receives what his formula announces (${read})`);
    },
    after: 'bac — the formula announces what the jar receives',
  });
  await goalIs(H, 2);
  // —— one launch: a diameter is written on the ball ——
  await oneLaunch(H, 'bac');
  const last = (await H.scene()).nums;
  H.w.check(last.diam === true, 'bac: the last ball gives its diameter');
  const tags = flat(await H.page.$$eval('[data-so-dim]', (e) => e.map((x) => x.textContent)));
  H.w.check(tags.includes(`diamètre${2 * last.r}dm`), `bac: the diameter is written on the figure (${tags})`);
  H.w.check((await count(H, '[data-so-num="base"] [data-so-pick]')) === 2, 'bac: he chooses the number to raise');
  await setHis(H, { coef: BALL.coef, base: 0, exp: BALL.exp }, ['button', 'digit', 'keys']);
  await H.shot('bac — the one-launch ball');
  await H.press('Enter');
}

// ───────────────────────── the float store: an exact value, a display rounded ─────────────────────────
async function reserve(H) {
  await inPool(H, 'réserve', 'exact');
  const exactOf = async () => {
    const n = (await H.scene()).nums;
    const k = volume(n.P[0]);
    H.w.check(Number.isInteger(k), `réserve: the number in front of π is whole (${k})`);
    return { k };
  };
  // —— WRONG first: another number in front of π ——
  const s0 = await H.scene();
  const a0 = await exactOf();
  await setHis(H, { k: a0.k + 5 }, ['type']);
  await H.shot('réserve — another number in front of π');
  await launch(H);
  H.w.check(
    ['value', 'whole', 'third', 'diam'].includes((await H.scene()).run.why),
    'réserve: his volume is not the float’s',
  );
  H.w.check((await count(H, '[data-so-his]')) === 1, 'réserve: HIS volume is marked on the jar');
  await missed(H, 'réserve', s0.nums, 1, [`${a0.k}\\pi`, litres(a0.k * PI)]);
  await through(H, 'réserve', 0, exactOf, [['type'], ['buttons'], ['type']], {
    before: 'réserve — the number in front of π',
    shown: async (want) => {
      H.w.check((await count(H, '[data-so-calc]')) === 1, 'réserve: the calculator shows his number times π');
      const read = await jarRead(H);
      H.w.check(read === litres(want.k * PI), `réserve: the jar receives the volume the walk computes (${read})`);
    },
    after: 'réserve — the exact value holds',
  });
  await goalIs(H, 1);
  // —— the display rounded: the walk reads the calculator's screen ——
  H.w.check((await H.page.locator('.so-root').getAttribute('data-so-goal')) === 'approx', 'réserve: now the rounding');
  const roundOf = async () => {
    const n = (await H.scene()).nums;
    const screen = await H.page.locator('[data-so-screen]').getAttribute('data-so-screen');
    const value = Number(screen.replace(',', '.'));
    H.w.check(Math.abs(value - n.k * PI) < 1e-5, `réserve: the screen shows ${n.k}π (${screen})`);
    const scaled = Math.round(value * 10 ** n.digits);
    return {
      n,
      value,
      his: n.digits ? { u: Math.floor(scaled / 10), t: scaled % 10 } : { u: scaled },
    };
  };
  const s1 = await H.scene();
  const r0 = await roundOf();
  // WRONG first: the display cut when the rounding goes up, one unit more otherwise
  const up = Math.round(r0.value * 10 ** r0.n.digits) !== Math.floor(r0.value * 10 ** r0.n.digits);
  const off = r0.n.digits
    ? up
      ? { u: Math.floor(r0.value), t: Math.floor(r0.value * 10) % 10 }
      : { u: r0.his.u + 1, t: r0.his.t }
    : { u: up ? Math.floor(r0.value) : r0.his.u + 1 };
  await setHis(H, off, ['type', 'keys']);
  await launch(H);
  H.w.check(
    (await H.scene()).run.why === (up ? 'cut' : 'value'),
    `réserve: his rounding is off (${(await H.scene()).run.why})`,
  );
  H.w.check((await count(H, '[data-so-zoom]')) === 1, 'réserve: the ruler shows where his value stands');
  await H.shot('réserve — a rounding that is off', { now: true });
  await missed(H, 'réserve (arrondi)', s1.nums, 2);
  await through(
    H,
    'réserve (arrondi)',
    1,
    async () => (await roundOf()).his,
    [['type', 'keys'], ['buttons'], ['type']],
    {
      before: 'réserve — a display to round',
      shown: async () => {
        H.w.check((await count(H, '[data-so-mark="his"]')) === 1, 'réserve: his value is on the ruler');
      },
      after: 'réserve — the next digit decides',
    },
  );
  await goalIs(H, 2);
  await oneLaunch(H, 'réserve');
  await setHis(H, await exactOf(), ['type']);
  await H.theme();
  await H.shot('réserve — the one-launch float (dark)');
  await H.theme();
  await H.press('Enter');
}

// ───────────────────────── the buoy workshop: a solid taken apart ─────────────────────────
async function atelier(H) {
  await inPool(H, 'atelier', 'parts');
  H.w.check((await count(H, '[data-so-jar]')) === 0, 'atelier: no jar on the workbench');
  const namesOf = async () => {
    const n = (await H.scene()).nums;
    H.w.check(
      (await count(H, '[data-so-piece]')) === n.P.length && (await count(H, '[data-so-chip]')) === n.P.length,
      `atelier: ${n.P.length} parts drawn, ${n.P.length} names asked`,
    );
    return Object.fromEntries(n.P.map((p, i) => [`p${i}`, SHAPES.indexOf(p.s)]));
  };
  // —— nothing chosen: no launch is spent ——
  const cells = (await H.state()).battery?.cells;
  await H.press('Enter');
  await H.page.waitForTimeout(300);
  H.w.check((await H.state()).battery?.cells === cells, 'atelier: without a name, no launch is spent');
  // —— WRONG first: another name for the last part ——
  const s0 = await H.scene();
  const a0 = await namesOf();
  const lastName = `p${s0.nums.P.length - 1}`;
  await setHis(H, { ...a0, [lastName]: (a0[lastName] + 1) % 6 }, ['button']);
  await H.shot('atelier — a name that does not fit');
  await launch(H);
  const off = await H.scene();
  H.w.check(off.run.why === 'name', 'atelier: a part is not what he named');
  H.w.check(off.frame?.pass === false, 'atelier: the buoy comes apart up to that part, which is refused');
  H.w.check(/n’estpas/.test(await say(H)), 'atelier: Zéro says what HIS name would look like');
  await missed(H, 'atelier', s0.nums, 1);
  const sizes = new Set();
  await through(
    H,
    'atelier',
    0,
    async () => {
      const a = await namesOf();
      sizes.add(Object.keys(a).length);
      return a;
    },
    [['button'], ['digit'], ['keys']],
    {
      before: 'atelier — every part named',
      shown: async (want) => {
        H.w.check((await H.scene()).frame?.apart === Object.keys(want).length, 'atelier: every part is taken apart');
      },
      after: 'atelier — the buoy taken apart',
    },
  );
  await goalIs(H, 1);
  await oneLaunch(H, 'atelier');
  await setHis(H, await namesOf(), ['button']);
  await H.shot('atelier — the one-launch buoy');
  await H.press('Enter');
}

// ───────────────────────── the quay: added, or taken away ─────────────────────────
async function quai(H) {
  await inPool(H, 'quai', 'total');
  const totalOf = async () => {
    const n = (await H.scene()).nums;
    H.w.check(n.P.length === 2, 'quai: a marker has two parts');
    const hollow = Boolean(n.P[1].hole);
    const [a, b] = n.P.map(volume);
    return { n, hollow, a, b, his: { op: hollow ? 1 : 0, k: hollow ? a - b : a + b } };
  };
  // —— WRONG first: the other operation ——
  const s0 = await H.scene();
  const a0 = await totalOf();
  await setHis(H, { op: 1 - a0.his.op, k: a0.hollow ? a0.a + a0.b : a0.a - a0.b }, ['button', 'type']);
  await H.shot('quai — the other operation');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'op', 'quai: his operation does not fit the marker');
  H.w.check(/(ajouté|retranché)/.test(await say(H)), 'quai: Zéro says what HIS operation does');
  const round = a0.n.P[0].r !== undefined;
  await missed(H, 'quai', s0.nums, 1, round ? [`${a0.his.k}\\pi`] : []);
  const ops = new Set();
  await through(
    H,
    'quai',
    0,
    async () => {
      const a = await totalOf();
      ops.add(a.his.op);
      return a.his;
    },
    [
      ['button', 'type'],
      ['digit', 'buttons'],
      ['keys', 'type'],
    ],
    {
      before: 'quai — an operation and a volume',
      shown: async () => {
        H.w.check((await count(H, '[data-so-read]')) === 1, 'quai: the jar reads the water the marker pushed out');
      },
      after: 'quai — the marker is in the water',
    },
  );
  H.w.check(ops.size === 2, `quai: a sum and a difference are met (${[...ops].join(' ')})`);
  await goalIs(H, 1);
  await oneLaunch(H, 'quai');
  await setHis(H, (await totalOf()).his, ['button', 'type']);
  await H.shot('quai — the one-launch marker');
  await H.press('Enter');
}

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/4e\/(nombres_calculs\/puissances-4e|espace_geometrie\/representations-espace-4e)$/,
      questions: 6,
    }),
    'bac-a-ballons': bac,
    'reserve-des-flotteurs': reserve,
    'atelier-des-bouees': atelier,
    'quai-des-balises': quai,
  },
};
