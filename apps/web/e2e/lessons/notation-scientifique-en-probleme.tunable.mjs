// The places of `notation-scientifique-en-probleme` in « Le monde réglable » (kind `sci`, « Le labo de sciences »:
// the wall of measures, the calculation board, « combien de fois ? »), played BY HAND by `e2e/tunable-world.mjs`.
// The walk reads the question the scene deals and computes every answer itself; it never reads the lesson's answers.
// In each place a WRONG writing first (it is played, the host never says « faux », another question is dealt), then
// the right ones through the student's ways: the buttons, the digit of a choice's rank, ↑ ↓, digits typed; one launch
// at the end.
import { flat, launch, rest, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

const say = async (H) => flat((await H.state()).say);
const count = (H, sel) => H.page.locator(sel).count();
const isChoice = (name) => name !== 'k';

/** The answer of a question, computed here: ONE digit in front, then the exponent. */
function answerOf(kind, n) {
  let e = n.e;
  if (kind !== 'write') {
    const prod = kind === 'calc' && n.op === 'prod';
    const front = prod ? n.a * n.b : n.a / n.b;
    e = (prod ? n.m + n.n : n.m - n.n) + (front >= 10 ? 1 : front < 1 ? -1 : 0);
  }
  const said = { a: 0, sign: e < 0 ? 1 : 0, k: Math.abs(e) };
  return kind === 'times' ? { op: 0, ...said } : said;
}
async function focus(H, name) {
  for (let k = 0; k < 5; k += 1) {
    if ((await H.scene()).handle === name) return;
    await H.press('ArrowRight');
  }
}
/** Sets his handles to `want`, each by one of the student's ways ('button', 'digit', 'keys', 'type', 'buttons'). */
async function setHis(H, want, hows) {
  for (const [i, [name, v]] of Object.entries(want).entries()) {
    const now = (await H.scene()).his[name];
    if (v === now) continue;
    const how = hows[i % hows.length];
    if (isChoice(name)) {
      if (how !== 'digit' && how !== 'keys') {
        await H.click(`[data-sn-num="${name}"] [data-sn-pick="${v}"]`);
        continue;
      }
      await focus(H, name);
      const list = await H.page.$$eval(`[data-sn-num="${name}"] [data-sn-pick]`, (b) =>
        b.map((x) => Number(x.dataset.snPick)),
      );
      if (how === 'digit') await H.press(String(list.indexOf(v) + 1));
      else
        for (let k = 0; k < 4; k += 1) {
          if ((await H.scene()).his[name] === v) break;
          await H.press('ArrowUp');
        }
      continue;
    }
    if (how === 'buttons' && Math.abs(v - now) <= 9) {
      for (let k = 0; k < Math.abs(v - now); k += 1)
        await H.click(`[data-sn-num="${name}"] button[aria-label="${v > now ? 'plus' : 'moins'}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'keys' && Math.abs(v - now) <= 9) await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
    else await H.typeNumber(v);
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `sci: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
async function inLab(H, tag, kind) {
  const root = H.page.locator('.sn-root');
  H.w.check((await root.getAttribute('data-sn-goal')) === kind, `${tag}: he is at the lab's board (${kind})`);
  H.w.check(Boolean(await H.page.$('[data-sn-host]')), `${tag}: the club's host is there`);
  H.w.check(
    Boolean(await H.page.$('.sn-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.sn-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter in the lab`,
  );
  H.w.check((await count(H, '[data-sn-ask]')) === 1, `${tag}: the host's question is on the screen`);
  H.w.check((await count(H, '[data-sn-rail]')) === 1, `${tag}: the ruler of powers of ten lies on the table`);
  H.w.check((await count(H, '[data-sn-pins]')) === 0, `${tag}: no pin on the ruler before a launch`);
  H.w.check((await count(H, '[data-sn-line]')) === 0, `${tag}: nothing is unfolded on the board before a launch`);
}
/** Enter with nothing chosen: nothing is spent, Zéro says what is missing. */
async function nothingChosen(H, tag) {
  const cells = (await H.state()).battery?.cells;
  await H.press('Enter');
  await H.page.waitForTimeout(300);
  H.w.check((await H.state()).battery?.cells === cells, `${tag}: with nothing chosen, no launch is spent`);
  H.w.check((await H.scene()).run === null, `${tag}: nothing is played`);
  H.w.check(/d’abord/.test(await say(H)), `${tag}: Zéro says what is still to choose`);
}
/** A wrong writing is PLAYED, kept marked off, never called « faux »; then ANOTHER question. */
async function wrongFirst(H, tag, kind, twist, misses) {
  const s = await H.scene();
  const want = twist(answerOf(kind, s.nums), s.nums);
  await setHis(H, want, ['button', 'type']);
  await launch(H);
  const after = await H.scene();
  const off = await say(H);
  H.w.check(after.run.ok === false, `${tag}: his writing does not hold`);
  H.w.check(!/faux/i.test(off) && off.length > 20, `${tag}: the host says what the board showed, never « faux »`);
  H.w.check((await count(H, '[data-sn-row="off"]')) >= 1, `${tag}: his writing is kept, marked off`);
  await H.shot(`${tag} — a wrong writing played`, { now: true });
  await rest(H);
  const next = await H.scene();
  H.w.check(
    next.miss === misses && JSON.stringify(next.nums) !== JSON.stringify(s.nums),
    `${tag}: a miss, ANOTHER question`,
  );
  H.w.check(next.frame === null && next.run === null, `${tag}: the new question is not played yet`);
}
/** The questions of goal `g`, written right until the goal changes; the first one is looked at. */
async function through(H, tag, kind, g, hows, lines) {
  let n = 0;
  for (; n < 8; n += 1) {
    const s = await H.scene();
    if (s.goal !== g || s.done) break;
    const want = answerOf(kind, s.nums);
    await setHis(H, want, hows[n % hows.length]);
    if (n === 0) {
      await H.shot(`${tag} — written`);
      await launch(H);
      const t = await H.scene();
      H.w.check(t.run.ok === true, `${tag}: his writing holds (${JSON.stringify(want)})`);
      H.w.check((await count(H, '[data-sn-line]')) === lines, `${tag}: the board unfolds ${lines} lines`);
      H.w.check((await count(H, '[data-sn-pins="0"]')) === 1, `${tag}: his pin lands on the measure's`);
      H.w.check((await count(H, '[data-sn-row="ok"]')) >= 1, `${tag}: his answer is kept in the table`);
      await H.shot(`${tag} — played`, { now: true });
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
/** A place: a wrong writing, the goal's questions, then ONE launch for the key. */
const board = (tag, kind, twist, hows, lines, seen) => async (H) => {
  await settled(H);
  await inLab(H, tag, kind);
  await nothingChosen(H, tag);
  await wrongFirst(H, tag, kind, twist, 1);
  await seen?.(H);
  await through(H, tag, kind, 0, hows, lines);
  await goalIs(H, 1);
  H.w.check((await H.scene()).once === true, `${tag}: the last question is a one-launch one`);
  H.w.check((await H.state()).battery?.cells === 1, `${tag}: ONE launch for the key`);
  await setHis(H, answerOf(kind, (await H.scene()).nums), ['button', 'type']);
  await H.shot(`${tag} — the one-launch question`);
  await H.press('Enter');
};

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/4e\/nombres_calculs\/puissances-4e$/,
      questions: 6,
    }),
    // the exponent one rank too far: another number, his pin lands elsewhere on the ruler
    mesures: board(
      'mesures',
      'write',
      (a) => ({ ...a, k: a.k + 1 }),
      [
        ['button', 'button', 'type'],
        ['digit', 'keys', 'buttons'],
        ['keys', 'digit', 'keys'],
      ],
      2,
    ),
    // the same number, but ten in front: not yet a scientific writing
    calcul: board(
      'calcul',
      'calc',
      (a) => ({ ...a, a: 2, k: a.sign === 1 ? a.k - 1 : a.k + 1 }),
      [
        ['button', 'digit', 'type'],
        ['keys', 'button', 'buttons'],
        ['digit', 'keys', 'keys'],
      ],
      3,
    ),
    // a difference: it says how much MORE, not how many times
    fois: board(
      'fois',
      'times',
      (a) => ({ ...a, op: 1 }),
      [
        ['button', 'button', 'button', 'type'],
        ['digit', 'keys', 'digit', 'buttons'],
      ],
      3,
      async (H) => {
        H.w.check((await count(H, '[data-sn-pins]')) === 0, 'fois: a wrong operation lands no pin');
      },
    ),
  },
};
