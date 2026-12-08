// The places of `racine-carree-en-probleme` in « Le monde réglable » (kind `root`, « Le labo de sciences »: the square
// panel, the mast's guy-wire, the orders), played BY HAND by `e2e/tunable-world.mjs`. The walk reads the question the
// scene deals and computes every answer itself; it never reads the lesson's answers. In each place a WRONG answer
// first (it is played, Zéro never says « faux », another question is dealt), then the right ones through the
// student's ways: the − + buttons, ↑ ↓, digits typed, the digit of a choice's rank; one launch at the end.
import { flat, launch, rest, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

const say = async (H) => flat((await H.state()).say);
const count = (H, sel) => H.page.locator(sel).count();
const isChoice = (name) => name === 'mode';
const MODE = { exact: 0, unit: 1, tenth: 2, hundredth: 3 };

/** The answer of a question, computed here: the square, its root, the rounding asked. */
function answerOf(kind, n) {
  const r = n.area ?? n.dx ** 2 + n.dy ** 2;
  const cut = (p) => {
    const v = Math.round(Math.sqrt(r) * 10 ** p);
    return { u: Math.floor(v / 10 ** p), d: v % 10 ** p };
  };
  if (kind === 'frame') return { lo: Math.floor(Math.sqrt(r)) };
  if (kind === 'side') return cut(1);
  if (kind === 'hyp') return { q: r, ...cut(1) };
  const mode = MODE[n.ask];
  return mode === 0 ? { mode, u: r, d: 0 } : { mode, ...cut(mode - 1) };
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
        await H.click(`[data-rc-num="${name}"] [data-rc-pick="${v}"]`);
        continue;
      }
      await focus(H, name);
      const list = await H.page.$$eval(`[data-rc-num="${name}"] [data-rc-pick]`, (b) =>
        b.map((x) => Number(x.dataset.rcPick)),
      );
      if (how === 'digit') await H.press(String(list.indexOf(v) + 1));
      else
        for (let k = 0; k < 5; k += 1) {
          if ((await H.scene()).his[name] === v) break;
          await H.press('ArrowUp');
        }
      continue;
    }
    if (how === 'buttons' && Math.abs(v - now) <= 9) {
      for (let k = 0; k < Math.abs(v - now); k += 1)
        await H.click(`[data-rc-num="${name}"] button[aria-label="${v > now ? 'plus' : 'moins'}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'keys' && Math.abs(v - now) <= 9) await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
    else await H.typeNumber(v);
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `root: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
async function inLab(H, tag, kind) {
  const root = H.page.locator('.rc-root');
  H.w.check((await root.getAttribute('data-rc-goal')) === kind, `${tag}: he is in the club's workshop (${kind})`);
  H.w.check(Boolean(await H.page.$('[data-rc-host]')), `${tag}: the club's host is there`);
  H.w.check(
    Boolean(await H.page.$('.rc-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.rc-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter in the workshop`,
  );
  H.w.check((await count(H, '[data-rc-ask]')) === 1, `${tag}: the host's question is on the screen`);
  H.w.check((await count(H, '[data-rc-figure]')) === 1, `${tag}: the plan shows the panel or the mast`);
  H.w.check((await count(H, '[data-rc-rail="0:0"]')) === 1, `${tag}: the ruler of whole numbers lies on the table`);
  H.w.check((await count(H, '[data-rc-pins]')) === 0, `${tag}: no pin on the ruler before a launch`);
  H.w.check((await count(H, '[data-rc-line]')) === 0, `${tag}: nothing is worked out on the plan before a launch`);
  const calc = await H.page.locator('[data-rc-calc]').getAttribute('data-rc-calc');
  H.w.check(
    kind === 'side' || kind === 'order' ? /^√\d+ ≈ /.test(calc) : calc === '',
    `${tag}: the calculator ${kind === 'side' || kind === 'order' ? 'shows the root' : 'shows nothing yet'} (« ${calc} »)`,
  );
}
/** A wrong answer is PLAYED, kept marked off, never called « faux »; then ANOTHER question. */
async function wrongFirst(H, tag, kind, twist, misses) {
  const s = await H.scene();
  const want = twist(answerOf(kind, s.nums), s.nums);
  await setHis(H, want, ['button', 'type']);
  await launch(H);
  const after = await H.scene();
  const off = await say(H);
  H.w.check(after.run.ok === false, `${tag}: his answer does not hold`);
  H.w.check(!/faux/i.test(off) && off.length > 20, `${tag}: Zéro says what the plan showed, never « faux »`);
  H.w.check((await count(H, '[data-rc-row="off"]')) >= 1, `${tag}: his answer is kept, marked off`);
  await H.shot(`${tag} — a wrong answer played`, { now: true });
  await rest(H);
  const next = await H.scene();
  H.w.check(
    next.miss === misses && JSON.stringify(next.nums) !== JSON.stringify(s.nums),
    `${tag}: a miss, ANOTHER question`,
  );
  H.w.check(next.frame === null && next.run === null, `${tag}: the new question is not played yet`);
}
/** The questions of goal `g`, answered right until the goal changes; the first one is looked at. */
async function through(H, tag, g, hows) {
  let n = 0;
  for (; n < 8; n += 1) {
    const s = await H.scene();
    if (s.goal !== g || s.done) break;
    const want = answerOf(s.kind, s.nums);
    await setHis(H, want, hows[n % hows.length]);
    if (n === 0) {
      const exact = s.kind === 'order' && want.mode === 0;
      if (s.kind === 'hyp') {
        const calc = await H.page.locator('[data-rc-calc]').getAttribute('data-rc-calc');
        H.w.check(calc.startsWith(`√${want.q} `), `${tag}: the calculator shows the root of HIS square (« ${calc} »)`);
      }
      await H.shot(`${tag} (${s.kind}) — answered`);
      await launch(H);
      const t = await H.scene();
      const lines = s.kind === 'frame' || s.kind === 'hyp' ? 3 : 2;
      H.w.check(t.run.ok === true, `${tag}: his answer holds (${JSON.stringify(want)})`);
      H.w.check((await count(H, '[data-rc-line]')) === lines, `${tag}: the plan works out ${lines} lines`);
      H.w.check(
        (await count(H, '[data-rc-pins="ok"]')) === (exact ? 0 : 1),
        `${tag}: ${exact ? 'an exact value needs no ruler' : 'his pin lands on the root'}`,
      );
      if (s.kind === 'frame')
        H.w.check((await count(H, '[data-rc-square]')) === 2, `${tag}: his two squares are drawn around the panel`);
      else if (!exact && !(s.kind === 'order' && want.mode === 1))
        // to the unit, the ruler of whole numbers is already the right one
        H.w.check((await count(H, '[data-rc-rail="0:0"]')) === 0, `${tag}: the ruler zoomed around the root`);
      H.w.check((await count(H, '[data-rc-row="ok"]')) >= 1, `${tag}: his answer is kept in the table`);
      await H.shot(`${tag} (${s.kind}) — played`, { now: true });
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
/** A place: a wrong answer, its goals one after the other, then ONE launch for the key. */
const bench = (tag, kinds, twist, hows, seen) => async (H) => {
  await settled(H);
  await inLab(H, tag, kinds[0]);
  await wrongFirst(H, tag, kinds[0], twist, 1);
  await seen?.(H);
  for (let g = 0; g < kinds.length - 1; g += 1) {
    await through(H, tag, g, hows);
    await goalIs(H, g + 1);
  }
  const last = await H.scene();
  H.w.check(last.once === true && last.kind === kinds.at(-1), `${tag}: the last question is a one-launch one`);
  H.w.check((await H.state()).battery?.cells === 1, `${tag}: ONE launch for the key`);
  await setHis(H, answerOf(last.kind, last.nums), ['button', 'type']);
  await H.shot(`${tag} — the one-launch question`);
  await H.press('Enter');
};

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/4e\/nombres_calculs\/puissances-4e$/,
      questions: 6,
    }),
    // half of the area: his squares are drawn far around the panel
    panneau: bench(
      'panneau',
      ['frame', 'side', 'side'],
      (a, n) => ({ lo: Math.floor(n.area / 2) }),
      [
        ['type', 'buttons'],
        ['keys', 'type'],
        ['buttons', 'keys'],
      ],
      async (H) => {
        H.w.check((await count(H, '[data-rc-pins]')) === 0, 'panneau: a new question starts with a bare ruler');
      },
    ),
    // the lengths added, not their squares: nothing lands on the ruler
    hauban: bench('hauban', ['hyp', 'hyp'], (a, n) => ({ q: n.dx + n.dy, u: 0, d: 0 }), [
      ['type', 'type', 'buttons'],
      ['type', 'keys', 'type'],
    ]),
    // another form than the one the order asks for
    commande: bench('commande', ['order', 'order'], (a) => ({ ...a, mode: a.mode === 1 ? 2 : 1, d: 0 }), [
      ['button', 'type', 'type'],
      ['digit', 'type', 'type'],
      ['keys', 'buttons', 'type'],
    ]),
  },
};
