// The places of `resoudre-un-triangle-rectangle` in « Le monde réglable » (kind `slope`, « Le parc dans les arbres »:
// the rope workshop, the great mast, the two guy-wires), played BY HAND by `e2e/tunable-world.mjs`. The walk reads
// what a student reads — the items WRITTEN on each triangle, the item asked on the formula line — and computes every
// answer itself with its own trigonometry; it never reads the lesson's answers. In each place a WRONG answer first
// (the park plays it, tells no right answer, deals another question), then the right ones through the student's ways:
// the word buttons, the digit of a word's rank, ↑; one launch at the end.
import { flat, launch, rest } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';
import {
  LINES,
  SIDES,
  count,
  givenOf,
  goalIs,
  inPark,
  missed,
  oneLaunch,
  rad,
  rolesOf,
  say,
  setHis,
  through,
} from '../lib/tunableSlope.mjs';

const deg = (r) => (r * 180) / Math.PI;
const PYTH = 3;
const COMP = 4;
/** The names the formula line gives to the items of the two triangles: [name, triangle, item]. */
const NAMES = [
  ['BDC', 1, 'a'],
  ['BCD', 1, 'c'],
  ['BAC', 0, 'a'],
  ['ACB', 0, 'c'],
  ['CD', 1, 'L'],
  ['BD', 1, 'd'],
  ['AC', 0, 'L'],
  ['AB', 0, 'd'],
  ['BC', 0, 'h'],
];
/** The item asked, read on the formula line: the name written before « : ». */
const askedOf = async (H) => {
  const head = flat((await H.state()).formula).split(':')[0];
  const hit = NAMES.find(([name]) => head.includes(name));
  H.w.check(Boolean(hit), `slope: the formula line names the item asked (${head})`);
  return { t: hit[1], want: hit[2] };
};
/** The whole right triangle, from the items its figure writes (two of them at least, one a length). */
const whole = (X) => {
  let { d, h, L } = X;
  let a = X.a ?? (X.c === undefined ? undefined : 90 - X.c);
  if (a !== undefined) {
    if (L !== undefined) [d, h] = [L * Math.cos(rad(a)), L * Math.sin(rad(a))];
    else if (d !== undefined) [h, L] = [d * Math.tan(rad(a)), d / Math.cos(rad(a))];
    else [d, L] = [h / Math.tan(rad(a)), h / Math.sin(rad(a))];
  } else {
    if (L === undefined) L = Math.hypot(d, h);
    else if (d === undefined) d = Math.sqrt(L * L - h * h);
    else h = Math.sqrt(L * L - d * d);
    a = deg(Math.atan2(h, d));
  }
  return { d, h, L, a, c: 90 - a };
};
/**
 * The tool that finds `want` from what the figure of ONE triangle writes, and what to do with it — the walk's own
 * choice: a line when an acute angle is in play (× when the side asked is on top of the quotient, ÷ below; the arc
 * key for an angle), Pythagoras for three lengths (+ for the hypotenuse, −), 90° − for the second acute angle.
 */
const toolFor = (X, want, tools) => {
  const has = (k) => k in X;
  if (SIDES.includes(want)) {
    const corner = ['a', 'c'].find(has);
    if (corner)
      for (const line of [0, 1, 2]) {
        const [top, bottom] = LINES[line].map((r) => rolesOf(corner)[r]);
        const other = want === top ? bottom : want === bottom ? top : null;
        if (other && has(other)) return { tool: line, op: want === top ? 0 : 1 };
      }
    return { tool: PYTH, op: want === 'L' ? 0 : 1 };
  }
  if (tools.includes(COMP) && has(want === 'a' ? 'c' : 'a')) return { tool: COMP };
  const line = [0, 1, 2].find((l) => LINES[l].every((r) => has(rolesOf(want)[r])));
  return { tool: line, op: 1 };
};
const toolsOffered = (H) =>
  H.page.$$eval('[data-sl-num="tool"] [data-sl-pick]', (b) => b.map((x) => Number(x.dataset.slPick)));
/** His right handles for the question on screen: { tri?, tool, op? } — and the value the walk computes. */
const answerOf = async (H, { ops = true } = {}) => {
  const n = await givenOf(H);
  const { t, want } = await askedOf(H);
  const duo = n.T.length > 1;
  // the triangle to work in: the one that holds the item — for the shared mast, the one with two data
  const tri = !duo ? 0 : want === 'h' && Object.keys(n.T[0]).length < 2 ? 1 : want === 'h' ? 0 : t;
  const pick = toolFor(n.T[tri], want, await toolsOffered(H));
  const his = { ...(duo ? { tri } : {}), tool: pick.tool, ...(ops && pick.op !== undefined ? { op: pick.op } : {}) };
  return { his, value: whole(n.T[tri])[want], t, want, tri, n };
};
/** After a hit, Zéro reads the measure found: it is the one the walk computes (a tenth for a length, a degree). */
const holdsAt = async (H, tag, value, want) => {
  const shown = String(Number(value.toFixed(SIDES.includes(want) ? 1 : 0))).replace('.', '{,}');
  H.w.check((await say(H)).includes(shown), `${tag}: the park finds the measure the walk computes (${shown})`);
};

// ───────────────────────── the rope workshop: which tool ─────────────────────────
async function atelier(H) {
  await inPark(H, 'atelier', 'step', 'zip');
  H.w.check((await toolsOffered(H)).join() === '0,1,2,3', 'atelier: four tools offered — three lines and Pythagoras');
  H.w.check((await count(H, '[data-sl-num="op"]')) === 0, 'atelier: the tool alone is asked');
  const answer = async () => (await answerOf(H, { ops: false })).his;
  // —— WRONG first: another tool ——
  const s0 = await H.scene();
  const a0 = await answerOf(H, { ops: false });
  H.w.check(Object.keys(a0.n.T[0]).length === 2, 'atelier: two data are written on the figure');
  await setHis(H, { tool: (a0.his.tool + 1) % 4 }, ['button']);
  await H.shot('atelier — a tool that does not fit');
  await launch(H);
  H.w.check(
    ['missing', 'noangle', 'unlinked', 'kind'].includes((await H.scene()).run.why),
    `atelier: his tool finds nothing here (${(await H.scene()).run.why})`,
  );
  await missed(H, 'atelier', s0.nums, 1);
  const tools = new Set();
  await through(
    H,
    'atelier',
    0,
    async () => {
      const his = await answer();
      tools.add(his.tool);
      return his;
    },
    [['button'], ['digit'], ['keys']],
    {
      before: 'atelier — a tool chosen',
      shown: async () => {
        H.w.check((await count(H, '[data-sl-state="is-lit"]')) >= 2, 'atelier: what his tool relates is lit');
      },
      after: 'atelier — the tool relates what is known and what is asked',
    },
  );
  H.w.check(tools.has(PYTH) && tools.size >= 2, `atelier: Pythagoras and a line are met (${[...tools].join(' ')})`);
  await goalIs(H, 1);
  await oneLaunch(H, 'atelier');
  await setHis(H, await answer(), ['digit']);
  await H.shot('atelier — the one-launch rope');
  await H.press('Enter');
}

// ───────────────────────── the great mast: the whole triangle ─────────────────────────
async function mat(H) {
  await inPark(H, 'mât', 'step', 'mast');
  H.w.check((await toolsOffered(H)).join() === '0,1,2,3,4', 'mât: five tools offered — with « 90° − »');
  // —— WRONG first: the right line, the other operation ——
  const s0 = await H.scene();
  const a0 = await answerOf(H);
  H.w.check(SIDES.includes(a0.want) && a0.his.op !== undefined, 'mât: a length is asked first');
  await setHis(H, { tool: a0.his.tool, op: 1 - a0.his.op }, ['button', 'button']);
  await H.shot('mât — the other operation');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'value', 'mât: his calculation gives another length');
  H.w.check(/Letrianglenesefermepas/.test(await say(H)), 'mât: Zéro says what HIS length does to the triangle');
  await missed(H, 'mât', s0.nums, 1, [a0.value.toFixed(1).replace('.', '{,}')]);
  const b0 = await givenOf(H);
  H.w.check(Object.keys(b0.T[0]).length === 2, 'mât: after a miss another mast is dealt, nothing found is written');
  const wants = new Set();
  const play = (g, name) =>
    through(
      H,
      name,
      g,
      async () => {
        const a = await answerOf(H);
        wants.add(a.want);
        H.w.check(
          Object.keys(a.n.T[0]).length >= 2 && !(a.want in a.n.T[0]),
          `${name}: the item asked (${a.want}) is not written on the figure`,
        );
        return a.his;
      },
      [
        ['button', 'button'],
        ['digit', 'digit'],
        ['keys', 'button'],
      ],
      {
        before: `${name} — a tool and what he does with it`,
        shown: async () => {
          H.w.check((await count(H, '[data-sl-calc]')) === 1, `${name}: the calculator shows his calculation`);
        },
        after: `${name} — the park draws what the calculator displays`,
      },
    );
  await play(0, 'mât');
  await goalIs(H, 1);
  const two = await givenOf(H);
  H.w.check(!('a' in two.T[0]) && !('c' in two.T[0]), 'mât: the second mast gives two lengths and no angle');
  await play(1, 'mât (deux longueurs)');
  H.w.check(wants.has('c') || wants.has('a'), `mât: an angle is asked too (${[...wants].join(' ')})`);
  await goalIs(H, 2);
  await oneLaunch(H, 'mât');
  const last = await answerOf(H);
  await setHis(H, last.his, ['button', 'button']);
  await H.theme();
  await H.shot('mât — the one-launch mast (dark)');
  await H.theme();
  await H.press('Enter');
}

// ───────────────────────── the two wires: two triangles, one mast ─────────────────────────
async function haubans(H) {
  await inPark(H, 'haubans', 'step', 'mast');
  H.w.check((await count(H, '[data-sl-tri="1"]')) === 1, 'haubans: a second triangle stands on the other side');
  H.w.check(
    (await count(H, '[data-sl-num="tri"] [data-sl-pick]')) === 2,
    'haubans: he says in which triangle he works',
  );
  // —— WRONG first: the mast looked for in the triangle that has a single datum ——
  const s0 = await H.scene();
  const a0 = await answerOf(H);
  H.w.check(a0.want === 'h' && a0.tri === 0, 'haubans: the mast is asked first, in the triangle with two data');
  H.w.check(Object.keys(a0.n.T[1]).length === 1, 'haubans: the other triangle has a single datum');
  await setHis(H, { tri: 1, tool: 2, op: 0 }, ['button', 'button', 'button']);
  await H.shot('haubans — the triangle with a single datum');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'missing', 'haubans: his line needs a length that triangle does not give');
  await missed(H, 'haubans', s0.nums, 1, [a0.value.toFixed(1).replace('.', '{,}')]);
  // the mast he missed is NOT written afterwards: another mast is dealt, its height asked again
  const b0 = await answerOf(H);
  H.w.check(b0.want === 'h' && !('h' in b0.n.T[0]) && !('h' in b0.n.T[1]), 'haubans: no height is told after a miss');
  await setHis(H, b0.his, ['button', 'button', 'button']);
  await launch(H);
  H.w.check((await H.scene()).run.ok === true, 'haubans: the height holds in the triangle with two data');
  await holdsAt(H, 'haubans (hauteur)', b0.value, b0.want);
  await rest(H);
  // —— WRONG again: an item of BCD looked for in ABC ——
  const s1 = await H.scene();
  const a1 = await answerOf(H);
  H.w.check(a1.t === 1 && 'h' in a1.n.T[1], 'haubans: the mast found is now written in the second triangle');
  await setHis(H, { ...a1.his, tri: 0 }, ['button', 'button', 'button']);
  await launch(H);
  H.w.check((await H.scene()).run.why === 'elsewhere', 'haubans: the item asked is not in his triangle');
  H.w.check(/n’enfaitpaspartie/.test(await say(H)), 'haubans: Zéro says his triangle does not hold it');
  await missed(H, 'haubans (autre triangle)', s1.nums, 2);
  const tris = new Set();
  let value = null;
  await through(
    H,
    'haubans',
    0,
    async () => {
      const a = await answerOf(H);
      tris.add(a.tri);
      value = a;
      return a.his;
    },
    [
      ['button', 'button', 'button'],
      ['digit', 'digit', 'digit'],
      ['keys', 'button', 'button'],
    ],
    {
      before: 'haubans — a triangle, a tool, an operation',
      shown: async () => holdsAt(H, 'haubans', value.value, value.want),
      after: 'haubans — the measure is drawn',
    },
  );
  H.w.check(tris.size === 2, `haubans: he works in both triangles (${[...tris].join(' ')})`);
  await goalIs(H, 1);
  await oneLaunch(H, 'haubans');
  const last = await answerOf(H);
  H.w.check(last.t === 1, 'haubans: the last question is in the second triangle');
  await setHis(H, last.his, ['button', 'button', 'button']);
  await H.shot('haubans — the one-launch wire');
  await H.press('Enter');
}

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/(3e\/espace_geometrie\/(cosinus-sinus-tangente|calculer-un-angle)|4e\/espace_geometrie\/pythagore-4e)$/,
      questions: 6,
    }),
    'atelier-des-cordes': atelier,
    'grand-mat': mat,
    'deux-haubans': haubans,
  },
};
