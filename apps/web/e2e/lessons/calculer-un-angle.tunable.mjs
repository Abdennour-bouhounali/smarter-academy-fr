// The places of `calculer-un-angle` in « Le monde réglable » (kind `slope`, « Le parc dans les arbres »: the children's
// slide, the climbing net, the safety sheet), played BY HAND by `e2e/tunable-world.mjs`. The walk reads what a student
// reads — the two lengths WRITTEN on the triangle, the angle asked, the calculator's display — and computes every
// answer itself with its own trigonometry; it never reads the lesson's answers. In each place a WRONG answer first
// (the park plays it, tells no right answer, deals another question), then the right ones through the student's ways:
// digits typed, ↑ ↓, the − + buttons, the word buttons, the digit of a word's rank; one launch at the end.
import { flat, launch } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';
import { count, givenOf, goalIs, inPark, missed, oneLaunch, say, setHis, through } from '../lib/tunableSlope.mjs';

const deg = (r) => (r * 180) / Math.PI;
/** The angle at the foot (a) of a triangle, from the two lengths its figure writes. */
const footAngle = (X) => {
  if ('d' in X && 'h' in X) return deg(Math.atan(X.h / X.d));
  if ('d' in X && 'L' in X) return deg(Math.acos(X.d / X.L));
  return deg(Math.asin(X.h / X.L));
};
/** The line the two written lengths give for the angle asked (0 cos, 1 sin, 2 tan). */
const LINE = {
  a: { dh: 2, dL: 0, hL: 1 },
  c: { dh: 2, hL: 0, dL: 1 },
};
const lineFor = (X, corner) => LINE[corner][['d', 'h', 'L'].filter((k) => k in X).join('')];
/** The angle asked by a step, read on the formula line: the name written before « = ». */
const askedCorner = async (H) => (flat((await H.state()).formula).includes('ACB') ? 'c' : 'a');
const twoLengths = async (H, tag) => {
  const X = (await givenOf(H)).T[0];
  H.w.check(Object.keys(X).length === 2 && !('a' in X) && !('c' in X), `${tag}: two lengths are written, no angle`);
  return X;
};

// ───────────────────────── the slide: by trials, then the arc key ─────────────────────────
async function toboggan(H) {
  await inPark(H, 'toboggan', 'seek', 'slide');
  H.w.check(!/arc/i.test(`${(await H.state()).say}`), 'toboggan: no key is named before the trials');
  const seekAnswer = async () => ({ deg: Math.round(footAngle(await twoLengths(H, 'toboggan'))) });
  // —— WRONG first: three degrees too many ——
  const s0 = await H.scene();
  const a0 = await seekAnswer();
  H.w.check(s0.his.deg === 45, 'toboggan: his angle starts at 45°');
  await setHis(H, { deg: a0.deg + 3 }, ['type'], false);
  await H.shot('toboggan — three degrees too many');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'ray', 'toboggan: his ray misses the top');
  H.w.check(
    (await H.page.locator('[data-sl-his="ray"]').getAttribute('data-sl-deg')) === String(a0.deg + 3),
    'toboggan: HIS ray is drawn at his angle',
  );
  H.w.check(/au-dessusdusommet/.test(await say(H)), 'toboggan: Zéro says where his ray passes');
  await missed(H, 'toboggan', s0.nums, 1, [`$${a0.deg}^\\circ$`]);
  await through(H, 'toboggan', 0, seekAnswer, [['type'], ['keys'], ['buttons']], {
    words: false,
    before: 'toboggan — an angle set',
    shown: async () => {
      H.w.check(/Tonrayonpasseparlesommet/.test(await say(H)), 'toboggan: his ray passes through the top');
    },
    after: 'toboggan — the ray reaches the top',
  });
  // —— the key: the direct key first ——
  await goalIs(H, 1);
  H.w.check(/arc/.test(`${(await H.state()).say}`), 'toboggan: the arc key is named after the trials');
  const keyAnswer = async () => ({ tool: lineFor(await twoLengths(H, 'toboggan (touche)'), 'a'), op: 1 });
  const s1 = await H.scene();
  const k1 = await keyAnswer();
  const right1 = Math.round(footAngle((await givenOf(H)).T[0]));
  await setHis(H, { tool: k1.tool, op: 0 }, ['button']);
  await H.shot('toboggan — the direct key on a quotient');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'key', 'toboggan: the direct key gives no angle');
  H.w.check(/cen’estpasunemesured’angle/.test(await say(H)), 'toboggan: Zéro says what HIS key displays');
  await missed(H, 'toboggan (touche)', s1.nums, 2, [`${right1}^\\circ`]);
  await through(H, 'toboggan (touche)', 1, keyAnswer, [['button'], ['digit', 'digit'], ['keys', 'button']], {
    before: 'toboggan — a line and the arc key',
    shown: async () => {
      const angle = Math.round(footAngle((await givenOf(H)).T[0]));
      H.w.check(
        (await H.page.locator('[data-sl-his="ray"]').getAttribute('data-sl-deg')) === String(angle),
        `toboggan: the angle is drawn at the measure the walk computes (${angle}°)`,
      );
      H.w.check((await count(H, '[data-sl-calc]')) === 1, 'toboggan: the calculator shows his calculation');
    },
    after: 'toboggan — the calculator gives the angle',
  });
  await goalIs(H, 2);
  await oneLaunch(H, 'toboggan');
  await setHis(H, await keyAnswer(), ['button']);
  await H.theme();
  await H.shot('toboggan — the one-launch slide (dark)');
  await H.theme();
  await H.press('Enter');
}

// ───────────────────────── the climbing net: which line ─────────────────────────
async function filet(H) {
  await inPark(H, 'filet', 'step', 'ladder');
  H.w.check((await count(H, '[data-sl-num="tool"] [data-sl-pick]')) === 3, 'filet: three lines offered');
  H.w.check((await count(H, '[data-sl-num="op"]')) === 0, 'filet: the line alone is asked');
  const toolAnswer = async () => ({ tool: lineFor(await twoLengths(H, 'filet'), await askedCorner(H)) });
  // —— WRONG first: a line that needs a length the figure does not give ——
  const s0 = await H.scene();
  const t0 = await toolAnswer();
  await setHis(H, { tool: (t0.tool + 1) % 3 }, ['button']);
  await H.shot('filet — a line that lacks a side');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'missing', 'filet: his line needs a length that is not known');
  H.w.check(/n’estpasconnu/.test(await say(H)), 'filet: Zéro says what HIS line compares');
  await missed(H, 'filet', s0.nums, 1);
  const corners = new Set();
  await through(
    H,
    'filet',
    0,
    async () => {
      corners.add(await askedCorner(H));
      return toolAnswer();
    },
    [['button'], ['digit'], ['keys']],
    {
      before: 'filet — a line chosen',
      shown: async () => {
        H.w.check((await count(H, '[data-sl-state="is-lit"]')) === 2, 'filet: the two sides his line compares are lit');
        H.w.check(/lesdeuxlongueursconnues/.test(await say(H)), 'filet: his line compares the two known lengths');
      },
      after: 'filet — the line compares the two known sides',
    },
  );
  H.w.check(corners.size >= 1, `filet: an angle is asked (${[...corners].join(' ')})`);
  await goalIs(H, 1);
  await oneLaunch(H, 'filet');
  await setHis(H, await toolAnswer(), ['digit']);
  await H.shot('filet — the one-launch net');
  await H.press('Enter');
}

// ───────────────────────── the safety sheet: rounding the display ─────────────────────────
/** What the calculator displays, read on its screen (or on the formula line), and the precision that is asked. */
const displayOf = async (H) => {
  const screen = await H.page.$('[data-sl-screen]');
  const text = screen
    ? await screen.getAttribute('data-sl-screen')
    : flat((await H.state()).formula)
        .match(/(\d+)\{,\}(\d+)/)
        .slice(1, 3)
        .join(',');
  const value = Number(text.replace(',', '.'));
  // the tenth of a degree is asked when he has a handle for the tenths
  const tenth = (await count(H, '[data-sl-num="t"]')) === 1;
  return { value, tenth };
};
const roundFor = ({ value, tenth }) => {
  if (!tenth) return { u: Math.round(value) };
  const t = Math.round(value * 10);
  return { u: Math.floor(t / 10), t: t % 10 };
};
/** The neighbour that is NOT the nearest: the display cut, or pushed one step too far. */
const otherFor = ({ value, tenth }) => {
  const k = tenth ? 10 : 1;
  const lo = Math.floor(value * k);
  const t = Math.round(value * k) === lo ? lo + 1 : lo;
  return tenth ? { u: Math.floor(t / 10), t: t % 10 } : { u: t };
};
async function fiche(H) {
  await inPark(H, 'fiche', 'round', 'slide', { triangle: false });
  const answer = async () => roundFor(await displayOf(H));
  // —— WRONG first: the other whole number ——
  const s0 = await H.scene();
  const d0 = await displayOf(H);
  H.w.check(d0.value > 0 && !d0.tenth, `fiche: a display to round to the degree (${d0.value})`);
  await setHis(H, otherFor(d0), ['type'], false);
  await H.shot('fiche — the other whole number');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'far', 'fiche: his number frames the display but is not the nearest');
  H.w.check((await count(H, '[data-sl-mark="his"]')) === 1, 'fiche: HIS number is placed on the ruler');
  H.w.check(/encadrebienlavaleuraffichée/.test(await say(H)), 'fiche: Zéro says where his number stands');
  await missed(H, 'fiche', s0.nums, 1);
  await through(H, 'fiche', 0, answer, [['type'], ['buttons']], {
    words: false,
    before: 'fiche — a display rounded to the degree',
    shown: async () => {
      H.w.check(/leplusproche/.test(await say(H)), 'fiche: his number is the nearest');
    },
    after: 'fiche — the nearest whole number',
  });
  // —— to the tenth: the other tenth first ——
  await goalIs(H, 1);
  const s1 = await H.scene();
  const d1 = await displayOf(H);
  H.w.check(d1.tenth, 'fiche: now the tenth of a degree is asked');
  H.w.check(/dixième/.test(`${(await H.state()).say}`), 'fiche: the host asks for the tenth of a degree');
  await setHis(H, otherFor(d1), ['type', 'keys'], false);
  await launch(H);
  H.w.check((await H.scene()).run.why === 'far', 'fiche: the other tenth is not the nearest');
  await missed(H, 'fiche (dixième)', s1.nums, 2);
  await through(
    H,
    'fiche (dixième)',
    1,
    answer,
    [
      ['type', 'keys'],
      ['type', 'buttons'],
    ],
    {
      words: false,
      before: 'fiche — a display rounded to the tenth',
      after: 'fiche — the nearest tenth',
    },
  );
  await goalIs(H, 2);
  await oneLaunch(H, 'fiche');
  await setHis(H, await answer(), ['type', 'keys'], false);
  await H.shot('fiche — the one-launch line');
  await H.press('Enter');
}

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/(3e\/espace_geometrie\/cosinus-sinus-tangente|6e\/nombres_calculs\/nombres-decimaux)$/,
      questions: 6,
    }),
    'toboggan-des-petits': toboggan,
    'filet-d-escalade': filet,
    'fiche-de-securite': fiche,
  },
};
