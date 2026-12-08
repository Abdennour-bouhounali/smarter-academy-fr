// The places of `fonction-affine` in « Le monde réglable » (kind `meter`, setting `lift`, « La tour panoramique »: the
// glass lift, the panoramic one, the car park's cabins, a mystery cabin), played BY HAND by `e2e/tunable-world.mjs`.
// ONE UNKNOWN PER PLACE: the glass lift asks for the FORMULA (he rides, then writes h(x) = ax + b), the panoramic for
// the LINE (the keeper says the formula; a point he places, the line from the start through it), the car park for the
// SIGNS read on a line, the mystery cabin for the EXPRESSION BY CALCULATION (the four numbers of two readings carried
// into « a = (☐ − ☐) ÷ (☐ − ☐) », then b typed). The walk reads what a student reads — the rows of HIS table, the
// keeper's words, the LINE drawn on the graph — and computes every answer itself (a and b from two rows or from two
// readings; the signs from where the line starts and which way it goes); it never reads the lesson's answers. In each
// place a WRONG answer first (the world runs it, tells no right one), then the right ones; one launch at the end.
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
  tries,
  valueAt,
} from '../lib/tunableMeter.mjs';

const kindIs = (H, kind) => H.until((k) => window.__tunable.state().scene?.kind === k, kind);
/** He walks: Zéro stands on his two legs in the scene, his scooter is nowhere. */
const onFoot = async (H, tag) =>
  H.w.check(
    Boolean(await H.page.$('.mt-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.mt-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter in a lift`,
  );
const inTower = async (H, tag) => {
  H.w.check(Boolean(await H.page.$('.mt-root--lift')), `${tag}: he is at the tower`);
  H.w.check(Boolean(await H.page.$('[data-mt-tower]')), `${tag}: the tower is drawn, with its ruler of heights`);
  H.w.check((await read(H, '.mt-ruler--up .mt-ruler__unit')).trim() === 'm', `${tag}: the ruler is in metres`);
  H.w.check(Boolean(await H.page.$('[data-mt-host]')), `${tag}: the keeper stands on the pavement`);
  await onFoot(H, tag);
};
/** Nothing of a removed routine: his table is empty when the place opens, the formula he would write is not asked. */
const noRoutine = async (H, tag) => {
  H.w.check((await rowsSeen(H)).length === 0, `${tag}: no try before — his table is empty`);
  H.w.check(!(await H.page.$('[data-mt-num="a"]')), `${tag}: no formula to write here`);
};

/** An affine formula has TWO numbers: a wrong one first (the world runs it), then the caller sets the right one. */
async function writeWrong(H, tag, [a, b], wrong) {
  await kindIs(H, 'write');
  await settled(H);
  H.w.check((await H.scene()).linear === false, `${tag}: an affine formula — two numbers to set`);
  H.w.check((await H.page.locator('[data-mt-num]').count()) === 2, `${tag}: TWO number boxes, a and b`);
  await setHis(H, { a: wrong[0], b: wrong[1] }, ['type']);
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === false, `${tag}: a formula that is not the lift's is run, and leaves it`);
  const words = flat((await H.state()).say);
  H.w.check(!words.includes(`${a}x+${b}`), `${tag}: Zéro never says the right formula`);
  await H.shot(`${tag} — his formula leaves the altimeter`, { now: true });
  await H.idle();
  await settled(H);
}

// ───────────────────────── the glass lift ─────────────────────────
async function ascenseur(H) {
  await inTower(H, 'ascenseur');
  H.w.check(
    Boolean(await H.page.$('[data-mt-car] [data-tw-mount="foot"]')),
    'ascenseur: Zéro rides IN the cabin, on foot',
  );
  const t = await tries(H, 'ascenseur', [2, 5, 8], ['buttons', 'keys', 'type']);
  H.w.check(t[1] > 0, `ascenseur: the lift does not start from the ground (${t})`);
  await writeWrong(H, 'ascenseur', t, [t[0] + t[1], 0]);
  H.w.check((await H.scene()).kind === 'write', 'ascenseur: the same lift — he changes HIS numbers');
  await setHis(H, { a: t[0], b: t[1] }, ['type']);
  await H.shot('ascenseur — the formula from his table');
  await H.pull();
  await settled(H);
  // —— one launch: another lift, in the keeper's words (no height to announce before: that routine is gone) ——
  await once(H, 'ascenseur');
  H.w.check((await H.scene()).kind === 'write', 'ascenseur: the one launch writes a formula — no announcement first');
  const m = (await said(H)).match(/palier à (\d+)\s*m du sol et monte de (\d+)\s*m/);
  const [b, a] = [Number(m[1]), Number(m[2])];
  H.w.check(a !== t[0] || b !== t[1], `ascenseur: another lift (${a}x + ${b})`);
  await setHis(H, { a, b }, ['type']);
  await H.shot('ascenseur — the one-launch lift');
  await H.press('Enter');
}

// ───────────────────────── the panoramic lift ─────────────────────────
async function panoramique(H) {
  await inTower(H, 'panoramique');
  // —— the start: 0 second, b metres — on the axis of ordinates, not at the origin ——
  await kindIs(H, 'price');
  await settled(H);
  await noRoutine(H, 'panoramique');
  // the keeper SAYS the lift's formula (writing it was the glass lift's unknown); the formula line shows it
  const m = (await said(H)).match(/palier à (\d+)\s*m et monte de (\d+)\s*m chaque seconde/);
  const t = [Number(m[2]), Number(m[1])];
  H.w.check(t[0] > 0 && t[1] > 0, `panoramique: the keeper says where it starts and how fast it climbs (${t})`);
  H.w.check(
    flat((await H.state()).formula).includes(`${t[0]}x+${t[1]}`),
    'panoramique: the formula line shows the lift’s formula',
  );
  H.w.check(
    (await H.page.locator('[data-mt-line] path').count()) === 0,
    'panoramique: no line is given to him before he places a point',
  );
  const s0 = await H.scene();
  H.w.check(s0.draw === true && s0.nums[0] === 0, 'panoramique: the first point he places is the start (0 s)');
  await setHis(H, { y: 0 }, ['type']);
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === false, 'panoramique: the origin is NOT its start — the altimeter says so');
  await H.shot('panoramique — the origin is not the start', { now: true });
  await H.idle();
  await settled(H);
  await setHis(H, { y: t[1] }, ['type']);
  H.w.check(Boolean(await H.page.$('[data-mt-his]')), 'panoramique: his point is on the graph before the cabin runs');
  await H.shot('panoramique — his point on the axis of ordinates');
  await H.pull();
  await settled(H);
  // —— other points: his point, and the line from the start through it ——
  await H.until(() => window.__tunable.state().scene?.nums?.[0] > 0);
  await settled(H);
  const seconds = async () => Number((await said(H)).match(/monte (\d+)\s*s/)[1]);
  await setHis(H, { y: valueAt(t, await seconds()) }, ['type']);
  H.w.check(
    (await H.page.locator('[data-mt-his] line, [data-mt-his] path').count()) >= 1,
    'panoramique: the line from the start through HIS point is drawn',
  );
  await H.shot('panoramique — his point and the line through his two points');
  await H.theme();
  await H.shot('panoramique — his point and the line (dark)');
  await H.theme();
  await announce(H, 'panoramique', 'price', 'y', async () => valueAt(t, await seconds()), t[0]);
  H.w.check(
    (await H.page.locator('[data-mt-line] path').count()) === 1,
    'panoramique: a right point placed — the line of the lift is drawn',
  );
  // —— one launch: the last point ——
  await once(H, 'panoramique');
  await setHis(H, { y: valueAt(t, await seconds()) }, ['type']);
  await H.shot('panoramique — the one-launch point');
  await H.press('Enter');
}

// ───────────────────────── the car park ─────────────────────────
/** What a student reads on the graph: where the line starts (over or under the axis), and which way it goes. */
const lineSeen = (H) =>
  H.page.evaluate(() => {
    const nums = (d) => d.match(/-?\d+(\.\d+)?/g).map(Number);
    const line = nums(document.querySelector('[data-mt-line] path').getAttribute('d'));
    const axis = nums(document.querySelector('[data-mt-zero]').getAttribute('d'));
    // the axis path: « M x top V bottom M x y0 H … » — y0 is the height of the value 0 on the screen
    const zero = axis[4];
    return {
      sb: line[1] < zero ? 1 : 2,
      sa: line[3] < line[1] ? 1 : 2,
      inside: document.querySelector('[data-mt-zero]').dataset.mtZero,
    };
  });
const choose = async (H, his) => {
  await H.click(`[data-mt-sign="sb${his.sb}"]`);
  await H.click(`[data-mt-sign="sa${his.sa}"]`);
};
async function parking(H) {
  await inTower(H, 'parking');
  await kindIs(H, 'signs');
  await settled(H);
  H.w.check((await H.page.locator('[data-mt-line] path').count()) === 1, 'parking: the line of the cabin is GIVEN');
  H.w.check(!(await H.page.$('[data-mt-car]')), 'parking: the cabin is hidden until it runs');
  H.w.check((await H.page.locator('[data-mt-sign]').count()) === 4, 'parking: two announcements, two words each');
  H.w.check((await rowsSeen(H)).length === 0, 'parking: no table — only the line');
  H.w.check(!/\d/.test(await said(H)), 'parking: the keeper gives no number');
  await H.shot('parking — the line of a cabin, nothing chosen');
  // nothing chosen: nothing runs
  await H.press('Enter');
  H.w.check((await H.scene()).run == null, 'parking: nothing runs before he has announced both');
  const n0 = (await H.scene()).nums;
  const seen = await lineSeen(H);
  await choose(H, { sb: seen.sb, sa: 3 - seen.sa });
  await H.shot('parking — a wrong way announced');
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === false, 'parking: a wrong announcement is run');
  H.w.check(Boolean(await H.page.$('[data-mt-car]')), 'parking: the cabin shows once it runs');
  await H.shot('parking — the cabin does not do what he announced', { now: true });
  await H.idle();
  await settled(H);
  const a0 = await H.scene();
  H.w.check(a0.miss >= 1 && JSON.stringify(a0.nums) !== JSON.stringify(n0), 'parking: a miss, ANOTHER cabin is dealt');
  const cases = new Set();
  for (let n = 0; n < 8; n += 1) {
    if (!(await alive(H, 'signs'))) break;
    const his = await lineSeen(H);
    cases.add(`${his.sb}${his.sa}`);
    if (n % 2) {
      // by the keyboard: ↑ ↓ choose, → goes to the other announcement
      for (let g = 0; g < 3 && (await H.scene()).handle !== 'sb'; g += 1) await H.press('ArrowRight');
      await H.press(his.sb === 1 ? 'ArrowUp' : 'ArrowDown');
      await H.press('ArrowRight');
      await H.press(his.sa === 1 ? 'ArrowUp' : 'ArrowDown');
    } else await choose(H, his);
    const set = (await H.scene()).his;
    H.w.check(set.sb === his.sb && set.sa === his.sa, `parking: his two words are set (${JSON.stringify(set)})`);
    if (his.sb === 2 && !cases.has('shot')) {
      cases.add('shot');
      H.w.check(his.inside === 'inside', 'parking: the axis of 0 is inside the graph when the line goes under it');
      await H.press('Enter');
      await held(H);
      H.w.check((await H.scene()).run.ok === true, 'parking: the cabin does what he read on the line');
      await H.shot('parking — a cabin that starts under the ground', { now: true });
      await H.theme();
      await H.shot('parking — a cabin under the ground (dark)', { now: true });
      await H.theme();
      await H.idle();
      await settled(H);
      continue;
    }
    await H.pull();
    await settled(H);
  }
  cases.delete('shot');
  H.w.check(cases.size >= 2, `parking: several kinds of cabins were read (${[...cases]})`);
  await once(H, 'parking');
  await choose(H, await lineSeen(H));
  await H.shot('parking — the one-launch cabin');
  await H.press('Enter');
}

// ───────────────────────── the mystery cabin: THE EXPRESSION BY CALCULATION ─────────────────────────
/** The keeper's two readings, as a student reads them in the bubble: [x1, y1, x2, y2]. */
const readings = async (H) => {
  const r = [...(await said(H)).matchAll(/au bout de (\d+)\s*s, (\d+)\s*m/g)];
  return [Number(r[0][1]), Number(r[0][2]), Number(r[1][1]), Number(r[1][2])];
};
/** a from the differences of the two readings, then b — as the walk computes them, never read from the lesson. */
const fromReadings = ([x1, y1, x2, y2]) => {
  const a = (y2 - y1) / (x2 - x1);
  return [a, y1 - a * x1];
};
const RIGHT = { n1: 'y2', n2: 'y1', d1: 'x2', d2: 'x1' };
const holesAre = async (H, tag, want) => {
  const got = (await H.scene()).holes ?? {};
  const same = ['n1', 'n2', 'd1', 'd2'].every((h) => (got[h] ?? null) === (want[h] ?? null));
  H.w.check(same, `${tag}: his holes ${JSON.stringify(got)} — expected ${JSON.stringify(want)}`);
};
/** His four holes laid BY THE MOUSE: each chip carried from the keeper's bubble into its hole. */
const carry = async (H, want) => {
  for (const h of ['n1', 'n2', 'd1', 'd2'].filter((k) => want[k]))
    await H.dragTo(`[data-mt-ask] [data-mt-chip="${want[h]}"]`, `[data-mt-hole="${h}"]`);
};
/** His four holes laid BY THE KEYS: → from hole to hole, ↑ lays the next free chip. */
const keyIn = async (H, want) => {
  for (const [i, h] of ['n1', 'n2', 'd1', 'd2'].entries()) {
    for (let g = 0; g < 5 && (await H.scene()).handle !== h; g += 1) await H.press('ArrowRight');
    for (let g = 0; g < 4 && (await H.scene()).holes[h] !== want[h]; g += 1) await H.press('ArrowUp');
    H.w.check((await H.scene()).holes[h] === want[h], `mystere (keys): hole ${i + 1} holds ${want[h]}`);
  }
};
/** His b typed: a click in the field, then the digits. */
const typeB = async (H, b) => {
  await H.click('[data-mt-num="b"] b');
  await H.typeNumber(b);
  H.w.check((await H.scene()).his.b === b, `mystere: his b is typed (${b})`);
};
async function mystere(H) {
  await inTower(H, 'mystere');
  await kindIs(H, 'ratio');
  await settled(H);
  await noRoutine(H, 'mystere');
  const s0 = await H.scene();
  H.w.check(s0.stage === 'a', 'mystere: the pace is asked first');
  H.w.check(
    (await H.page.locator('[data-mt-ask] [data-mt-chip]').count()) === 4,
    'mystere: the four numbers the keeper says are four chips in his bubble',
  );
  H.w.check(
    (await H.page.locator('[data-mt-hole]').count()) === 4,
    'mystere: his line « a = (☐ − ☐) ÷ (☐ − ☐) » — four holes',
  );
  H.w.check(!(await H.page.$('[data-mt-num="b"]')), 'mystere: no b to type before the pace is found');
  H.w.check(!(await H.page.$('[data-mt-car]')), 'mystere: nobody saw it leave — the cabin is hidden until it runs');
  const r0 = await readings(H);
  const [a0] = fromReadings(r0);
  H.w.check(Number.isInteger(a0), `mystere: two readings give a whole pace (${r0} → ${a0})`);
  H.w.check(!flat(await said(H)).includes(`$${a0}$`), 'mystere: the keeper never says the pace');
  await H.shot('mystere — two readings of a cabin nobody saw leave');
  // —— a WRONG try first, by the mouse: the seconds divided by the metres ——
  const upside = { n1: 'x2', n2: 'x1', d1: 'y2', d2: 'y1' };
  await carry(H, upside);
  await holesAre(H, 'mystere (mouse)', upside);
  H.w.check(
    (await H.page.locator('[data-mt-ask] [data-mt-chip].is-gone').count()) === 4,
    'mystere: the chips carried leave their place in the bubble',
  );
  const q0 = (r0[2] - r0[0]) / (r0[3] - r0[1]);
  H.w.check(Math.abs((await H.scene()).quotient - q0) < 1e-9, `mystere: his line shows HIS quotient (${q0})`);
  await H.shot('mystere — the seconds over the metres, before the run');
  await H.press('Enter');
  await held(H);
  const wrong = await H.scene();
  H.w.check(wrong.run.ok === false, 'mystere: a pace that is not the cabin’s is run');
  H.w.check(
    Math.abs(wrong.run.ys[0] - (r0[1] + q0 * (r0[2] - r0[0]))) < 1e-9,
    `mystere: from the first reading, the altimeter shows what HIS pace gives at the second (${wrong.run.ys[0]})`,
  );
  const words = (await H.state()).say;
  console.log(`mystere — the world says after the wrong pace: ${words}`);
  H.w.check(
    flat(words).includes(`pas$${r0[3]}$m`) && !flat(words).includes(`$${a0}$`),
    `mystere: Zéro says what HIS pace gave and the second reading — never the right pace (${words})`,
  );
  H.w.check(Boolean(await H.page.$('[data-mt-car]')), 'mystere: the cabin shows once it runs');
  await H.shot('mystere — his pace run: the altimeter misses the second reading', { now: true });
  await H.theme();
  await H.shot('mystere — his pace run (dark)', { now: true });
  await H.theme();
  await H.idle();
  await settled(H);
  const s1 = await H.scene();
  H.w.check(
    s1.miss >= 1 && JSON.stringify(s1.nums) !== JSON.stringify(s0.nums),
    'mystere: a miss — ANOTHER cabin comes',
  );
  await holesAre(H, 'mystere (another cabin)', {});
  // —— right by the mouse: a chip moved from one hole to the other, one carried out, then the four in place ——
  const r1 = await readings(H);
  const [a1, b1] = fromReadings(r1);
  await H.dragTo('[data-mt-ask] [data-mt-chip="y1"]', '[data-mt-hole="n1"]');
  await H.dragTo('[data-mt-hole="n1"]', '[data-mt-hole="n2"]');
  await holesAre(H, 'mystere: the chip moved from one hole to the other', { n2: 'y1' });
  await H.dragTo('[data-mt-ask] [data-mt-chip="x1"]', '[data-mt-hole="d1"]');
  await H.dragTo('[data-mt-hole="d1"]', '[data-mt-ask]');
  await holesAre(H, 'mystere: a chip carried out of his line', { n2: 'y1' });
  await carry(H, { ...RIGHT, n2: undefined });
  await holesAre(H, 'mystere (mouse)', RIGHT);
  H.w.check((await H.scene()).quotient === a1, `mystere: (${r1[3]} − ${r1[1]}) ÷ (${r1[2]} − ${r1[0]}) = ${a1}`);
  await H.shot('mystere — the differences of the readings');
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === true, 'mystere: at his pace the cabin reaches the second reading');
  await H.shot('mystere — his pace is the cabin’s', { now: true });
  await H.idle();
  await H.until(() => window.__tunable.state().scene?.stage === 'b');
  await settled(H);
  // —— then b, TYPED: a wrong one first ——
  H.w.check(Boolean(await H.page.$('[data-mt-num="b"]')), 'mystere: now his b is to type');
  H.w.check(
    flat(await read(H, '[data-mt-bar]')).includes(`${a1}x`),
    'mystere: his bar writes h(x) with HIS pace, b still to type',
  );
  H.w.check((await rowsSeen(H)).length === 0, 'mystere: nothing in his table before he has found the start');
  await typeB(H, b1 + 2);
  await H.shot('mystere — a start typed');
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === false, 'mystere: a start that is not the cabin’s is run');
  const wordsB = (await H.state()).say;
  console.log(`mystere — the world says after the wrong start: ${wordsB}`);
  H.w.check(
    flat(wordsB).includes(`pas$${r1[1]}$m`) && !flat(wordsB).includes(`$${b1}$`),
    `mystere: Zéro says what HIS start gave at the first reading — never the right start (${wordsB})`,
  );
  await H.shot('mystere — his start run: the altimeter misses the first reading', { now: true });
  await H.theme();
  await H.shot('mystere — his start run (dark)', { now: true });
  await H.theme();
  await H.idle();
  await settled(H);
  H.w.check((await H.scene()).stage === 'a', 'mystere: a miss — another cabin, the pace again');
  // —— right by the keys: → to each hole, ↑ to lay a chip; b typed, a comma tried then taken back ——
  for (let n = 0; n < 4; n += 1) {
    if (!(await alive(H, 'ratio'))) break;
    const r = await readings(H);
    const [a, b] = fromReadings(r);
    await keyIn(H, RIGHT);
    H.w.check((await H.scene()).quotient === a, `mystere (keys): the pace ${a}`);
    await H.pull();
    await H.until(() => window.__tunable.state().scene?.stage === 'b');
    await settled(H);
    await typeB(H, b);
    if (n === 0) {
      await H.press(',');
      await H.press('5');
      H.w.check((await H.scene()).his.b === b + 0.5, `mystere: a decimal comma is typed (${b},5)`);
      await H.shot('mystere — a decimal start typed');
      await H.press('Backspace', 2);
      H.w.check((await H.scene()).his.b === b, 'mystere: ⌫ takes the decimals back');
      await H.click('[data-mt-num="b"] button[aria-label="plus"]');
      await H.click('[data-mt-num="b"] button[aria-label="moins"]');
      H.w.check((await H.scene()).his.b === b, 'mystere: − + beside the field');
    }
    if (n === 0) {
      // the table is read at the hold of the launch: the next cabin, dealt after it, opens on an empty table
      await H.press('Enter');
      await held(H);
      H.w.check((await H.scene()).run.ok === true, 'mystere: from his start, the cabin passes both readings');
      H.w.check(
        (await rowsSeen(H)).some((row) => row[0] === 0 && row[1] === b),
        'mystere: the start (0 ; b) is written in his table',
      );
      await H.shot('mystere — his start is the cabin’s', { now: true });
      await H.idle();
    } else await H.pull();
    await settled(H);
  }
  // —— one launch: the pace and the start together ——
  await once(H, 'mystere');
  H.w.check((await H.scene()).stage === 'both', 'mystere: the one launch asks the pace and the start together');
  const [a, b] = fromReadings(await readings(H));
  await carry(H, RIGHT);
  await typeB(H, b);
  H.w.check((await H.scene()).quotient === a, `mystere: the one-launch pace ${a}`);
  await H.shot('mystere — the one-launch cabin');
  await H.press('Enter');
}

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/3e\/organisation_gestion_donnees_fonctions\//,
      questions: 6,
    }),
    ascenseur,
    panoramique,
    parking,
    mystere,
  },
};
