// The places of `conversions-grandeurs-composees` in « Le monde réglable » (kind `convert`, « Le centre aquatique »
// on its opening day: the slide's radar, the pump room, the tiling and the tank), played BY HAND by
// `e2e/tunable-world.mjs`. The walk reads what a student reads — the quantity and its two units, the unit asked, the
// words on the buttons — and computes every answer itself, with its own table of units; it never reads the lesson's
// answers. In each place WRONG answers first (the board writes HIS lines and stops, tells no right answer, deals
// another question), then the right ones through the student's ways: the buttons, digits typed, the digit of a word's
// rank, ↑ ↓; one launch at the end.
import { flat, launch, rest, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

const say = async (H) => flat((await H.state()).say);
const count = (H, sel) => H.page.locator(sel).count();
/** A handle that is a word he chooses. */
const isWord = (name) => name === 'size' || name === 'time' || name === 'op';
/** The words on the buttons of a choice, with the value each one sets. */
const picksOf = (H, name) =>
  H.page.$$eval(`[data-cv-num="${name}"] [data-cv-pick]`, (b) =>
    b.map((x) => ({ v: Number(x.dataset.cvPick), text: x.textContent.replace(/\s/g, '') })),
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
        await H.click(`[data-cv-num="${name}"] [data-cv-pick="${v}"]`);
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
      const tens = name === 'v' ? Math.floor(gap / 10) : 0;
      for (let k = 0; k < tens; k += 1)
        await H.click(`[data-cv-num="${name}"] button[aria-label="${up ? 'plus 10' : 'moins 10'}"]`);
      for (let k = 0; k < gap - 10 * tens; k += 1)
        await H.click(`[data-cv-num="${name}"] button[aria-label="${up ? 'plus' : 'moins'}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'keys' && Math.abs(v - now) <= 12) await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
    else await H.typeNumber(v);
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `convert: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
async function inPool(H, tag, kind) {
  const root = H.page.locator('.cv-root');
  H.w.check((await root.getAttribute('data-cv-goal')) === kind, `${tag}: he is in the pool's room (${kind})`);
  H.w.check(Boolean(await H.page.$('[data-cv-host]')), `${tag}: the room's host is there`);
  H.w.check(
    Boolean(await H.page.$('.cv-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.cv-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter by the pool`,
  );
  H.w.check(!/€|euro|prix|gagn/i.test(await root.innerText()), `${tag}: no money in the pool`);
  H.w.check((await count(H, '[data-cv-board="0"]')) === 1, `${tag}: the board is there, nothing written yet`);
  H.w.check((await count(H, '[data-cv-ask]')) === 1, `${tag}: the host's question is on the screen`);
}
/** Enter with something not chosen: nothing is spent, Zéro says what is missing. */
async function nothingChosen(H, tag, word) {
  const cells = (await H.state()).battery?.cells;
  await H.press('Enter');
  await H.page.waitForTimeout(300);
  H.w.check((await H.state()).battery?.cells === cells, `${tag}: without ${word}, no launch is spent`);
  H.w.check((await H.scene()).run === null, `${tag}: nothing is played`);
}
/** A miss: HIS lines were written; nothing right is said or written; ANOTHER question is dealt. */
async function missed(H, name, before, misses, hidden = []) {
  const off = await say(H);
  const s = await H.scene();
  H.w.check(s.run.ok === false, `${name}: his answer does not hold`);
  H.w.check(!/faux/i.test(off) && off.length > 20, `${name}: Zéro says what his choice means, never « faux »`);
  const line = flat((await H.state()).formula);
  const rows = flat(s.rows.join(' '));
  for (const t of hidden)
    H.w.check(
      !off.includes(t) && !line.includes(t) && !rows.includes(t),
      `${name}: the right answer (${t}) is not told`,
    );
  H.w.check((await count(H, '[data-cv-row="off"]')) >= 1, `${name}: his answer is kept, marked off`);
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
      H.w.check((await count(H, '[data-cv-row="ok"]')) >= 1, `${tag}: his answer is kept in the table`);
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
const boardAt = (H) => H.page.locator('[data-cv-board]').first().getAttribute('data-cv-board');
const reachOf = (H, lane) => H.page.locator(`[data-cv-lane="${lane}"]`).getAttribute('data-cv-reach');

// —— the walk's own table of units ——
/** How many base units (metres, litres) a size unit holds, as a power of ten. */
const SIZE = { km: 3, m: 0, cm: -2, 'm³': 3, L: 0, mL: -3 };
const SEC = { s: 1, min: 60, h: 3600 };
/**
 * A quantity `v` in from[0]/from[1], asked in to[0]/to[1]: the number, and the words of the buttons that lead to it
 * (« ×1000 », « 3600s », read without their spaces) — nothing for a unit that does not change.
 */
async function chainOf(H, tag) {
  const s = await H.scene();
  const n = s.nums;
  const e = SIZE[n.from[0]] - SIZE[n.to[0]];
  const tf = SEC[n.from[1]];
  const tt = SEC[n.to[1]];
  const v = Math.round((n.v * 10 ** e * tt * 1e6) / tf) / 1e6;
  H.w.check(Number.isInteger(v) && v > 0 && v < 1000, `${tag}: the converted quantity is whole (${v})`);
  const want = {};
  const other = {};
  for (const name of s.handles) {
    if (name === 'v') continue;
    const picks = await picksOf(H, name);
    H.w.check(picks.length === 3, `${tag}: three ${name} choices (${picks.map((p) => p.text).join(' ')})`);
    if (name === 'size') {
      const k = String(10 ** Math.abs(e));
      const [sign, flip] = e > 0 ? ['×', '÷'] : ['÷', '×'];
      want.size = picks.find((p) => p.text === `${sign}${k}`)?.v;
      other.flip = picks.find((p) => p.text === `${flip}${k}`)?.v;
      other.decoy = picks.find((p) => p.text.startsWith(sign) && p.text !== `${sign}${k}`)?.v;
    } else {
      const small = tf > tt ? n.to[1] : n.from[1];
      const ratio = Math.max(tf, tt) / Math.min(tf, tt);
      want.time = picks.find((p) => p.text === `${ratio}${small}`)?.v;
      other.time = picks.find((p) => p.text !== `${ratio}${small}`)?.v;
    }
  }
  H.w.check(
    Object.values(want).every((x) => Number.isInteger(x)),
    `${tag}: the buttons that lead to it are on the screen (${JSON.stringify(want)})`,
  );
  const his = Object.fromEntries(s.handles.map((name) => [name, name === 'v' ? v : want[name]]));
  return { n, v, his, other, handles: s.handles, told: `${v}\\,\\text{${n.to.join('/')}}` };
}
const both = async (H, tag) => {
  H.w.check((await reachOf(H, 'measure')) === '0.700', `${tag}: the measure has run`);
  H.w.check((await reachOf(H, 'his')) === '0.700', `${tag}: HIS result runs beside it, together`);
};

// ───────────────────────── the slide's radar: km/h and m/s ─────────────────────────
async function radar(H) {
  await inPool(H, 'radar', 'chain');
  H.w.check((await count(H, '[data-cv-lane]')) === 2, 'radar: two lanes — the measure and his result');
  // —— nothing chosen: nothing is spent ——
  const s0 = await H.scene();
  const a0 = await chainOf(H, 'radar');
  H.w.check(a0.handles.join() === 'size,time,v', `radar: the distance, the duration, the speed (${a0.handles})`);
  await setHis(H, { v: 7 }, ['type']);
  await nothingChosen(H, 'radar', 'the distance changed');
  // —— WRONG first: the distance divided — the board writes HIS line and stops ——
  await setHis(H, { size: a0.other.flip, time: a0.his.time, v: 7 }, ['button', 'button', 'type']);
  await H.shot('radar — the distance divided');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'size', 'radar: his first line does not hold');
  H.w.check((await boardAt(H)) === '1', 'radar: the board stops at HIS first line');
  H.w.check((await reachOf(H, 'his')) === '0.000', 'radar: nothing runs for a line that does not hold');
  H.w.check(/Tu(divises|multiplies)/.test(await say(H)), 'radar: Zéro says what HIS operation would mean');
  await missed(H, 'radar (distance)', s0.nums, 1, [a0.told]);
  // —— WRONG again: the right distance, an hour that is not one ——
  const s1 = await H.scene();
  const a1 = await chainOf(H, 'radar');
  await setHis(H, { size: a1.his.size, time: a1.other.time, v: 7 }, ['digit', 'digit', 'type']);
  await launch(H);
  H.w.check((await H.scene()).run.why === 'time', 'radar: his duration does not hold');
  H.w.check((await boardAt(H)) === '2', 'radar: the board stops at HIS second line');
  H.w.check(/nedurepas/.test(await say(H)), 'radar: Zéro says his hour is not one');
  await missed(H, 'radar (durée)', s1.nums, 2, [a1.told]);
  // —— WRONG again: both lines hold, another speed — the two lanes run, apart ——
  const s2 = await H.scene();
  const a2 = await chainOf(H, 'radar');
  await setHis(H, { ...a2.his, v: a2.v + 5 }, ['button', 'keys', 'type']);
  await H.shot('radar — another speed');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'value', 'radar: his speed is not the radar’s');
  H.w.check((await reachOf(H, 'measure')) === '0.700', 'radar: the measure has run');
  H.w.check(Number(await reachOf(H, 'his')) > 0.7, 'radar: HIS speed goes ahead of the measure');
  H.w.check(/c’est(plus|moins)queles/.test(await say(H)), 'radar: Zéro says only more or less than the measure');
  const board = (await H.page.locator('[data-cv-board]').first().innerText()).replace(/\s/g, '');
  H.w.check(
    board.includes('≠') && !board.includes(`${a2.v}m/s`),
    `radar: the board writes his calculation without working it (${a2.v} is not on it)`,
  );
  await missed(H, 'radar (vitesse)', s2.nums, 3, [a2.told]);
  await through(
    H,
    'radar (km/h)',
    0,
    async () => (await chainOf(H, 'radar')).his,
    [
      ['button', 'button', 'type'],
      ['digit', 'keys', 'buttons'],
    ],
    {
      before: 'radar — from km per h to m per s',
      shown: async () => {
        H.w.check((await boardAt(H)) === '3', 'radar: the board writes the three lines');
        await both(H, 'radar');
        H.w.check(/lamêmevitesse/.test(await say(H)), 'radar: Zéro says it is the same speed');
      },
      after: 'radar — the same speed',
    },
  );
  await goalIs(H, 1);
  // —— the other way: the duration first; WRONG first — another factor for the kilometres ——
  const s3 = await H.scene();
  const a3 = await chainOf(H, 'radar');
  H.w.check(a3.handles.join() === 'time,size,v', `radar: now the duration comes first (${a3.handles})`);
  await setHis(H, { time: a3.his.time, size: a3.other.decoy, v: 7 }, ['button', 'button', 'type']);
  await launch(H);
  H.w.check((await H.scene()).run.why === 'size', 'radar: his factor is not the kilometre’s');
  H.w.check((await boardAt(H)) === '2', 'radar: the hour holds, his second line does not');
  H.w.check(/Cen’estpas/.test(await say(H)), 'radar: Zéro says his factor is not what parts the units');
  await missed(H, 'radar (facteur)', s3.nums, 4, [a3.told]);
  await through(
    H,
    'radar (m/s)',
    1,
    async () => (await chainOf(H, 'radar')).his,
    [
      ['keys', 'digit', 'type'],
      ['button', 'button', 'keys'],
    ],
    {
      before: 'radar — from m per s to km per h',
      shown: async () => both(H, 'radar'),
      after: 'radar — the distance of an hour',
    },
  );
  await goalIs(H, 2);
  await oneLaunch(H, 'radar');
  await setHis(H, (await chainOf(H, 'radar')).his, ['button', 'button', 'type']);
  await H.shot('radar — the one-launch speed');
  await H.press('Enter');
}

// ───────────────────────── the pump room: flows ─────────────────────────
async function pompes(H) {
  await inPool(H, 'pompes', 'chain');
  // —— only the duration changes: WRONG first — the right duration, another flow ——
  const s0 = await H.scene();
  const a0 = await chainOf(H, 'pompes');
  H.w.check(a0.handles.join() === 'time,v', `pompes: first only the duration changes (${a0.handles})`);
  H.w.check((await count(H, '[data-cv-num="size"]')) === 0, 'pompes: no handle for a unit that does not change');
  await setHis(H, { time: a0.his.time }, ['button']);
  await nothingChosen(H, 'pompes', 'a result');
  await setHis(H, { time: a0.his.time, v: a0.v + 20 }, ['button', 'type']);
  await launch(H);
  H.w.check((await H.scene()).run.why === 'value', 'pompes: his flow is not the pump’s');
  H.w.check(Number(await reachOf(H, 'his')) > 0.7, 'pompes: HIS gutter fills further than the measure');
  await missed(H, 'pompes (débit)', s0.nums, 1, [a0.told]);
  const ways = new Set();
  await through(
    H,
    'pompes (durée)',
    0,
    async () => {
      const a = await chainOf(H, 'pompes');
      ways.add(a.v > a.n.v ? 'more' : 'less');
      return a.his;
    },
    [
      ['digit', 'type'],
      ['button', 'buttons'],
    ],
    {
      before: 'pompes — the duration changes',
      shown: async () => {
        H.w.check((await boardAt(H)) === '2', 'pompes: two lines for one unit changed');
        await both(H, 'pompes');
        H.w.check(/lemêmedébit/.test(await say(H)), 'pompes: Zéro says it is the same flow');
      },
      after: 'pompes — the same flow',
    },
  );
  H.w.check(ways.size === 2, `pompes: a longer duration and a shorter one are met (${[...ways].join(' ')})`);
  await goalIs(H, 1);
  // —— the volume AND the duration: WRONG first — the volume the other way ——
  const s1 = await H.scene();
  const a1 = await chainOf(H, 'pompes');
  H.w.check(a1.handles.length === 3, `pompes: now the volume and the duration change (${a1.handles})`);
  await setHis(H, { ...a1.his, size: a1.other.flip, v: 7 }, ['button', 'button', 'type']);
  await H.shot('pompes — the volume the other way');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'size', 'pompes: his volume does not hold');
  H.w.check(/Tu(divises|multiplies)/.test(await say(H)), 'pompes: Zéro says what HIS operation would mean');
  await missed(H, 'pompes (volume)', s1.nums, 2, [a1.told]);
  const orders = new Set();
  await through(
    H,
    'pompes (volume et durée)',
    1,
    async () => {
      const a = await chainOf(H, 'pompes');
      orders.add(a.handles[0]);
      return a.his;
    },
    [
      ['button', 'button', 'type'],
      ['digit', 'digit', 'type'],
      ['keys', 'button', 'buttons'],
    ],
    {
      before: 'pompes — cubic metres per hour',
      shown: async () => {
        H.w.check((await boardAt(H)) === '3', 'pompes: the board writes the three lines');
        await both(H, 'pompes');
      },
      after: 'pompes — the board of a pump',
    },
  );
  H.w.check(orders.size === 2, `pompes: the volume first, then the duration first (${[...orders].join(' ')})`);
  await goalIs(H, 2);
  await oneLaunch(H, 'pompes');
  await setHis(H, (await chainOf(H, 'pompes')).his, ['button', 'button', 'type']);
  await H.theme();
  await H.shot('pompes — the one-launch flow (dark)');
  await H.theme();
  await H.press('Enter');
}

// ───────────────────────── the tiling and the tank: powers of ten ─────────────────────────
/** A length unit's power of ten against the metre. */
const SIDE = { km: 3, m: 0, dm: -1, cm: -2, mm: -3 };
async function carrelage(H) {
  await inPool(H, 'carrelage', 'power');
  /** `dim` directions, the side's exponent in each; × towards the small unit, ÷ towards the big one. */
  const powerOf = async () => {
    const n = (await H.scene()).nums;
    const p = SIDE[n.big] - SIDE[n.small];
    H.w.check(p > 0 && [2, 3].includes(n.dim), `carrelage: a big and a small unit (${n.big}, ${n.small})`);
    return { n, p, his: { op: n.dir === 'down' ? 0 : 1, n: p * n.dim } };
  };
  H.w.check((await count(H, '[data-cv-shape="square"]')) === 1, 'carrelage: a square for an area');
  await nothingChosen(H, 'carrelage', 'an operation');
  // —— WRONG first: the exponent of the SIDE — the board writes the side and stops ——
  const s0 = await H.scene();
  const a0 = await powerOf();
  await setHis(H, { op: a0.his.op, n: a0.p }, ['button', 'keys']);
  await H.shot('carrelage — the side’s exponent');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'n', 'carrelage: his exponent is the side’s');
  H.w.check((await boardAt(H)) === '1', 'carrelage: the board writes the side, and stops');
  H.w.check(/pourlecôté/.test(await say(H)), 'carrelage: Zéro says his exponent is for a length');
  await missed(H, 'carrelage (côté)', s0.nums, 1, [`10^{${a0.his.n}}`]);
  // —— WRONG again: the other operation ——
  const s1 = await H.scene();
  const a1 = await powerOf();
  await setHis(H, { op: 1 - a1.his.op, n: a1.his.n }, ['digit', 'type']);
  await launch(H);
  H.w.check((await H.scene()).run.why === 'op', 'carrelage: his operation goes the other way');
  H.w.check((await boardAt(H)) === '0', 'carrelage: nothing is written for an operation that does not fit');
  H.w.check(/Tu(divises|multiplies)/.test(await say(H)), 'carrelage: Zéro says what HIS operation would mean');
  await missed(H, 'carrelage (opération)', s1.nums, 2);
  await through(
    H,
    'carrelage (aire)',
    0,
    async () => (await powerOf()).his,
    [
      ['button', 'keys'],
      ['digit', 'buttons'],
      ['keys', 'type'],
    ],
    {
      before: 'carrelage — an area',
      shown: async () => {
        H.w.check((await boardAt(H)) === '3', 'carrelage: the side, the square, the result');
        H.w.check(/deuxdirections/.test(await say(H)), 'carrelage: Zéro says an area has two directions');
      },
      after: 'carrelage — two directions',
    },
  );
  await goalIs(H, 1);
  // —— a volume: WRONG first — one direction too many ——
  H.w.check((await count(H, '[data-cv-shape="cube"]')) === 1, 'carrelage: a cube for a volume');
  const s2 = await H.scene();
  const a2 = await powerOf();
  await setHis(H, { op: a2.his.op, n: a2.his.n + a2.p }, ['button', 'type']);
  await launch(H);
  H.w.check((await H.scene()).run.why === 'n', 'carrelage: his exponent counts too many');
  H.w.check(/tucomptestropde/.test(await say(H)), 'carrelage: Zéro says he counts too many');
  await missed(H, 'carrelage (volume)', s2.nums, 3, [`10^{${a2.his.n}}`]);
  const units = new Set();
  await through(
    H,
    'carrelage (volume)',
    1,
    async () => {
      const a = await powerOf();
      units.add(a.n.litre ? 'L' : a.n.small);
      return a.his;
    },
    [
      ['button', 'type'],
      ['digit', 'keys'],
      ['keys', 'buttons'],
    ],
    {
      before: 'carrelage — a volume',
      shown: async () => {
        H.w.check(/troisdirections/.test(await say(H)), 'carrelage: Zéro says a volume has three directions');
      },
      after: 'carrelage — three directions',
    },
  );
  H.w.check(units.size >= 2, `carrelage: several units of volume are met (${[...units].join(' ')})`);
  await goalIs(H, 2);
  await oneLaunch(H, 'carrelage');
  await setHis(H, (await powerOf()).his, ['button', 'type']);
  await H.shot('carrelage — the one-launch conversion');
  await H.press('Enter');
}

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/4e\/nombres_calculs\/puissances-4e$/,
      questions: 6,
    }),
    'radar-du-toboggan': radar,
    'salle-des-pompes': pompes,
    'carrelage-et-cuve': carrelage,
  },
};
