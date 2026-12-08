// The places of `cosinus-sinus-tangente` in « Le monde réglable » (kind `slope`, « Le parc dans les arbres »: the first
// zip-line, the two cables, the rope ladder, the great descent), played BY HAND by `e2e/tunable-world.mjs`. The walk
// reads what a student reads — the lengths and the angle WRITTEN on the triangle, the marked angle, what is asked —
// and computes every answer itself with its own trigonometry; it never reads the lesson's answers. In each place a
// WRONG answer first (the park plays it, tells no right answer, deals another question), then the right ones through
// the student's ways: the word buttons, the digit of a word's rank, ↑ ↓, digits typed, the − + buttons; one launch at
// the end.
import { launch } from '../lib/tunableScreen.mjs';
import {
  FN,
  LINES,
  ROLES,
  SIDES,
  count,
  figure,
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
import { warmupWalk } from '../lib/tunableWarmup.mjs';

// —— the walk's own answers ——
/** The names of the three sides for the marked angle: { d, h, L } → the rank of the role. */
const namesFor = (corner) => {
  const R = rolesOf(corner);
  return Object.fromEntries(SIDES.map((s) => [s, ROLES.findIndex((r) => R[r] === s)]));
};
/** The marked angle of a naming or a quotient question, read on the figure: the only arc drawn. */
const markedCorner = async (H) => {
  const names = Object.keys((await figure(H)).angles);
  H.w.check(names.length === 1, `slope: ONE angle is marked (${names.join(' ')})`);
  return names[0] === 'BAC' ? 'a' : 'c';
};
/** The line a quotient question asks, read on the formula line. */
const askedLine = async (H) => {
  const f = (await H.state()).formula;
  return ['\\cos', '\\sin', '\\tan'].findIndex((t) => f.includes(t));
};
const quotientFor = (line, corner) => {
  const R = rolesOf(corner);
  return { top: SIDES.indexOf(R[LINES[line][0]]), bottom: SIDES.indexOf(R[LINES[line][1]]) };
};
/** A step: the line that holds the known side and the asked one for the known angle, and × (0) or ÷ (1). */
const stepFor = (n) => {
  const X = n.T[0];
  const corner = ['a', 'c'].find((k) => k in X);
  const R = rolesOf(corner);
  for (let line = 0; line < 3; line += 1) {
    const [top, bottom] = LINES[line].map((r) => R[r]);
    const f = FN[line](rad(X[corner]));
    if (top === n.want && bottom in X) return { tool: line, op: 0, value: X[bottom] * f };
    if (bottom === n.want && top in X) return { tool: line, op: 1, value: X[top] / f };
  }
  throw new Error(`walk: no line finds ${n.want}`);
};
const fr = (v) => String(Number(v.toFixed(1))).replace('.', ',');

// ───────────────────────── the first zip-line: naming the sides ─────────────────────────
async function tyrolienne(H) {
  await inPark(H, 'tyrolienne', 'sides', 'zip');
  H.w.check((await count(H, '[data-sl-num] [data-sl-pick]')) === 9, 'tyrolienne: three names offered for each side');
  // —— WRONG first: the adjacent and the opposite sides swapped ——
  const s0 = await H.scene();
  const c0 = await markedCorner(H);
  const right0 = namesFor(c0);
  const swapped = Object.fromEntries(SIDES.map((s) => [s, right0[s] === 0 ? 0 : 3 - right0[s]]));
  await setHis(H, swapped, ['button']);
  await H.shot('tyrolienne — adjacent and opposite swapped');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'adj', 'tyrolienne: the side he calls adjacent is tried, and does not hold');
  H.w.check(/netouchepasl’angle/.test(await say(H)), 'tyrolienne: HIS adjacent side does not touch the angle');
  H.w.check((await count(H, '[data-sl-state="is-fail"]')) === 1, 'tyrolienne: the side that fails is shown');
  await missed(H, 'tyrolienne', s0.nums, 1);
  await through(H, 'tyrolienne', 0, async () => namesFor(await markedCorner(H)), [['button'], ['digit'], ['keys']], {
    before: 'tyrolienne — three names given',
    shown: async () => {
      H.w.check(
        /hypoténuse.*adjacent.*opposé/.test(await say(H)),
        'tyrolienne: the three names are said for the angle',
      );
    },
    after: 'tyrolienne — the three sides hold',
  });
  await goalIs(H, 1);
  await oneLaunch(H, 'tyrolienne');
  await setHis(H, namesFor(await markedCorner(H)), ['digit']);
  await H.theme();
  await H.shot('tyrolienne — the one-launch triangle (dark)');
  await H.theme();
  await H.press('Enter');
}

// ───────────────────────── the two cables: the same slope, then the three quotients ─────────────────────────
async function cables(H) {
  await inPark(H, 'câbles', 'same', 'zip');
  H.w.check((await count(H, '[data-sl-tri]')) === 2, 'câbles: two triangles, the small one and the long one');
  H.w.check(
    !/cosinus|sinus|tangente/i.test(`${(await H.state()).say}`),
    'câbles: no line is named before the experience',
  );
  const sameAnswer = async () => {
    const n = await givenOf(H);
    const X = n.T[0];
    const fig = await figure(H);
    H.w.check(
      fig.lens.AB === String(X.d) && fig.lens.BC === String(X.h) && fig.lens.AC === String(X.L),
      `câbles: the first cable's three lengths are written (${JSON.stringify(fig.lens)})`,
    );
    return { n: n.k * X[n.want] };
  };
  // —— WRONG first: one metre too many ——
  const s0 = await H.scene();
  const a0 = await sameAnswer();
  await setHis(H, { n: a0.n + 1 }, ['type'], false);
  await H.shot('câbles — one metre too many');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'angle', 'câbles: his cable has another slope');
  H.w.check((await count(H, '[data-sl-his="cable"]')) === 1, 'câbles: HIS cable is stretched');
  H.w.check(/cen’estpaslapentedupremiercâble/.test(await say(H)), 'câbles: the angle of his cable is said');
  await missed(H, 'câbles', s0.nums, 1, [`$${a0.n}$`]);
  await through(H, 'câbles', 0, sameAnswer, [['type'], ['keys'], ['buttons']], {
    words: false,
    before: 'câbles — the long cable’s missing length',
    shown: async () => {
      H.w.check(/Mêmeangle,mêmequotient/.test(await say(H)), 'câbles: same angle, same quotient');
    },
    after: 'câbles — the two cables have the same slope',
  });
  // —— the lines as quotients: upside down first ——
  await goalIs(H, 1);
  H.w.check(
    /cosinus.*sinus.*tangente/s.test(`${(await H.state()).say}`),
    'câbles: the three words come after the experience',
  );
  const ratioAnswer = async () => quotientFor(await askedLine(H), await markedCorner(H));
  const s1 = await H.scene();
  const q1 = await ratioAnswer();
  await setHis(H, { top: q1.bottom, bottom: q1.top }, ['button']);
  await H.shot('câbles — a quotient upside down');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'ratio', 'câbles: his quotient is not the line asked');
  H.w.check(/Tudivises/.test(await say(H)), 'câbles: Zéro says which sides HE divides');
  H.w.check((await count(H, '[data-sl-calc]')) === 1, 'câbles: the calculator shows HIS quotient');
  await missed(H, 'câbles (quotient)', s1.nums, 2);
  await through(H, 'câbles (quotient)', 1, ratioAnswer, [['button'], ['digit'], ['keys']], {
    before: 'câbles — a quotient written',
    shown: async () => {
      H.w.check((await count(H, '[data-sl-state="is-lit"]')) === 2, 'câbles: the two sides of his quotient are lit');
    },
    after: 'câbles — the quotient computed',
  });
  await goalIs(H, 2);
  await oneLaunch(H, 'câbles');
  await setHis(H, await ratioAnswer(), ['button']);
  await H.shot('câbles — the one-launch quotient');
  await H.press('Enter');
}

// ───────────────────────── the rope ladder: which line ─────────────────────────
async function echelle(H) {
  await inPark(H, 'échelle', 'step', 'ladder');
  H.w.check((await count(H, '[data-sl-num="tool"] [data-sl-pick]')) === 3, 'échelle: three lines offered');
  H.w.check((await count(H, '[data-sl-num="op"]')) === 0, 'échelle: the line alone is asked');
  const toolAnswer = async () => ({ tool: stepFor(await givenOf(H)).tool });
  // —— WRONG first: a line that does not link what is known and what is asked ——
  const s0 = await H.scene();
  const t0 = await toolAnswer();
  await setHis(H, { tool: (t0.tool + 1) % 3 }, ['button']);
  await H.shot('échelle — a line that does not fit');
  await launch(H);
  H.w.check(
    ['unlinked', 'missing'].includes((await H.scene()).run.why),
    'échelle: his line does not link the two sides',
  );
  H.w.check(/n’yestpas|n’estpasconnu/.test(await say(H)), 'échelle: Zéro says what HIS line links');
  await missed(H, 'échelle', s0.nums, 1);
  await through(H, 'échelle', 0, toolAnswer, [['button'], ['digit'], ['keys']], {
    before: 'échelle — a line chosen',
    shown: async () => {
      H.w.check((await count(H, '[data-sl-state="is-lit"]')) === 2, 'échelle: the two sides his line links are lit');
      H.w.check((await count(H, '[data-sl-his="side"]')) === 0, 'échelle: nothing is computed yet');
    },
    after: 'échelle — the line links the known and the asked',
  });
  await goalIs(H, 1);
  await oneLaunch(H, 'échelle');
  await setHis(H, await toolAnswer(), ['digit']);
  await H.shot('échelle — the one-launch ladder');
  await H.press('Enter');
}

// ───────────────────────── the great descent: a length ─────────────────────────
async function descente(H) {
  await inPark(H, 'descente', 'step', 'zip');
  const stepAnswer = async () => {
    const { tool, op } = stepFor(await givenOf(H));
    return { tool, op };
  };
  // —— WRONG first: the right line, the other operation ——
  const s0 = await H.scene();
  const a0 = stepFor(await givenOf(H));
  H.w.check(a0.op === 0, 'descente: the first lengths are on top of the quotient');
  await setHis(H, { tool: a0.tool, op: 1 }, ['button']);
  await H.shot('descente — dividing where the length is on top');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'value', 'descente: his calculation gives another length');
  H.w.check((await count(H, '[data-sl-his="side"]')) === 1, 'descente: the side is drawn at HIS length');
  H.w.check(/Letrianglenesefermepas/.test(await say(H)), 'descente: the triangle does not close');
  await missed(H, 'descente', s0.nums, 1, [fr(a0.value)]);
  await through(H, 'descente', 0, stepAnswer, [['button'], ['digit', 'digit'], ['keys', 'button']], {
    before: 'descente — a line and an operation',
    shown: async () => {
      const value = fr(stepFor(await givenOf(H)).value);
      H.w.check(
        (await H.page.locator('[data-sl-his="side"]').getAttribute('data-sl-value')) === value,
        `descente: the side is drawn at the length the walk computes (${value})`,
      );
      H.w.check(/Letriangleseferme/.test(await say(H)), 'descente: the triangle closes');
    },
    after: 'descente — the triangle closes, Zéro rides down',
  });
  // —— the asked length below: multiplying first ——
  await goalIs(H, 1);
  const s1 = await H.scene();
  const a1 = stepFor(await givenOf(H));
  H.w.check(a1.op === 1, 'descente: now the asked length is below');
  await setHis(H, { tool: a1.tool, op: 0 }, ['button']);
  await launch(H);
  H.w.check((await H.scene()).run.why === 'value', 'descente: multiplying gives another length');
  await missed(H, 'descente (÷)', s1.nums, 2, [fr(a1.value)]);
  await through(H, 'descente (÷)', 1, stepAnswer, [['digit', 'button'], ['button']], {
    before: 'descente — the asked length is below',
    after: 'descente — divided, the triangle closes',
  });
  await goalIs(H, 2);
  await oneLaunch(H, 'descente');
  await setHis(H, await stepAnswer(), ['button']);
  await H.theme();
  await H.shot('descente — the one-launch descent (dark)');
  await H.theme();
  await H.press('Enter');
}

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/4e\/(espace_geometrie\/pythagore|proportionnalite_fonctions\/proportionnalite|nombres_calculs\/equations)-4e$/,
      questions: 6,
    }),
    'premiere-tyrolienne': tyrolienne,
    'deux-cables': cables,
    'echelle-de-corde': echelle,
    'grande-descente': descente,
  },
};
