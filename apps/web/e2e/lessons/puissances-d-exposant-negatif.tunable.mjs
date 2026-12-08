// The places of `puissances-d-exposant-negatif` in « Le monde réglable » (kind `lens`, « Le labo de sciences »: the
// optics bench, an image smaller than the slide, a written order, boxes of lenses), played BY HAND by
// `e2e/tunable-world.mjs`. The walk reads the bench the scene deals and computes every answer itself; it never reads
// the lesson's answers. In each place a WRONG announcement first (it is played, Zéro never says « faux », another
// bench is dealt), then the right ones through the student's ways: the buttons, digits typed, the digit of a word's
// rank, ↑ ↓; one launch at the end.
import { flat, launch, rest, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

const say = async (H) => flat((await H.state()).say);
const count = (H, sel) => H.page.locator(sel).count();
const isWord = (name) => name === 'side';

/** The answer of a bench, computed here: the lenses that remain. */
function answerOf(kind, n) {
  const e = kind !== 'count' ? n.m - n.n : n.op === 'prod' ? n.m + n.n : n.op === 'quot' ? n.m - n.n : n.m * n.n;
  if (kind === 'under') return { k: -e, d: n.a ** -e };
  const said = { k: Math.abs(e), side: e < 0 ? 1 : 0 };
  return kind === 'unfold' ? { up: n.m, down: n.n, ...said } : said;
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
    if (isWord(name)) {
      if (how !== 'digit' && how !== 'keys') {
        await H.click(`[data-ln-num="side"] [data-ln-pick="${v}"]`);
        continue;
      }
      await focus(H, name);
      const list = await H.page.$$eval('[data-ln-num="side"] [data-ln-pick]', (b) =>
        b.map((x) => Number(x.dataset.lnPick)),
      );
      if (how === 'digit') await H.press(String(list.indexOf(v) + 1));
      else
        for (let k = 0; k < 3; k += 1) {
          if ((await H.scene()).his[name] === v) break;
          await H.press('ArrowUp');
        }
      continue;
    }
    if (how === 'buttons' && Math.abs(v - now) <= 9) {
      for (let k = 0; k < Math.abs(v - now); k += 1)
        await H.click(`[data-ln-num="${name}"] button[aria-label="${v > now ? 'plus' : 'moins'}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'keys' && Math.abs(v - now) <= 9) await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
    else await H.typeNumber(v);
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `lens: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
async function inLab(H, tag, kind) {
  const root = H.page.locator('.ln-root');
  H.w.check((await root.getAttribute('data-ln-goal')) === kind, `${tag}: he is at the lab's bench (${kind})`);
  H.w.check(Boolean(await H.page.$('[data-ln-host]')), `${tag}: the club's host is there`);
  H.w.check(
    Boolean(await H.page.$('.ln-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.ln-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter in the lab`,
  );
  H.w.check((await count(H, '[data-ln-ask]')) === 1, `${tag}: the host's question is on the screen`);
  H.w.check((await count(H, '[data-ln-lamp="off"]')) === 1, `${tag}: the lamp is off before a launch`);
  H.w.check((await count(H, '[data-ln-image]')) === 0, `${tag}: no image before a launch`);
}
/** Enter with nothing announced: nothing is spent, Zéro says what is missing. */
async function nothingChosen(H, tag) {
  const cells = (await H.state()).battery?.cells;
  await H.press('Enter');
  await H.page.waitForTimeout(300);
  H.w.check((await H.state()).battery?.cells === cells, `${tag}: with nothing announced, no launch is spent`);
  H.w.check((await H.scene()).run === null, `${tag}: nothing is played`);
  H.w.check(/d’abord/.test(await say(H)), `${tag}: Zéro says what is still to set`);
}
/** A wrong announcement is PLAYED, kept marked off, never called « faux »; then ANOTHER bench. */
async function wrongFirst(H, tag, kind, twist, misses) {
  const s = await H.scene();
  const want = twist(answerOf(kind, s.nums), s.nums);
  await setHis(H, want, ['button', 'type']);
  await launch(H);
  const after = await H.scene();
  const off = await say(H);
  H.w.check(after.run.ok === false, `${tag}: his announcement does not hold`);
  H.w.check(!/faux/i.test(off) && off.length > 20, `${tag}: Zéro says what the bench showed, never « faux »`);
  H.w.check((await count(H, '[data-ln-row="off"]')) >= 1, `${tag}: his announcement is kept, marked off`);
  await H.shot(`${tag} — a wrong announcement played`, { now: true });
  await rest(H);
  const next = await H.scene();
  H.w.check(
    next.miss === misses && JSON.stringify(next.nums) !== JSON.stringify(s.nums),
    `${tag}: a miss, ANOTHER bench`,
  );
  H.w.check(next.frame === null && next.run === null, `${tag}: the new bench is not played yet`);
}
/** The benches of goal `g`, announced right until the goal changes; the first one is looked at. */
async function through(H, tag, kind, g, hows, shown) {
  let n = 0;
  for (; n < 8; n += 1) {
    const s = await H.scene();
    if (s.goal !== g || s.done) break;
    const want = answerOf(kind, s.nums);
    await setHis(H, want, hows[n % hows.length]);
    if (n === 0) {
      await H.shot(`${tag} — announced`);
      await launch(H);
      const t = await H.scene();
      H.w.check(t.run.ok === true, `${tag}: his announcement holds (${JSON.stringify(want)})`);
      H.w.check((await count(H, '[data-ln-lamp="on"]')) === 1, `${tag}: the lamp is lit`);
      H.w.check((await count(H, '[data-ln-image]')) === 1, `${tag}: the image is on the screen`);
      H.w.check((await count(H, '[data-ln-row="ok"]')) >= 1, `${tag}: his answer is kept in the table`);
      await shown?.(s.nums, want);
      await H.shot(`${tag} — played`, { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(n >= 1, `${tag}: goal ${g} is played (${n} bench(es))`);
}
const goalIs = async (H, g) => {
  await H.until((k) => window.__tunable.state().scene?.goal === k, g);
  await settled(H);
};
/** A place: a wrong announcement, the goal's benches, then ONE launch for the key. */
const bench = (tag, kind, twist, hows, shown) => async (H) => {
  await settled(H);
  await inLab(H, tag, kind);
  await nothingChosen(H, tag);
  await wrongFirst(H, tag, kind, twist, 1);
  await through(H, tag, kind, 0, hows, (n, want) => shown?.(H, n, want));
  await goalIs(H, 1);
  H.w.check((await H.scene()).once === true, `${tag}: the last bench is a one-launch one`);
  H.w.check((await H.state()).battery?.cells === 1, `${tag}: ONE launch for the key`);
  await setHis(H, answerOf(kind, (await H.scene()).nums), ['type', 'button']);
  await H.shot(`${tag} — the one-launch bench`);
  await H.press('Enter');
};

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/4e\/nombres_calculs\/puissances-4e$/,
      questions: 4,
    }),
    banc: bench(
      'banc',
      'pairs',
      (a) => ({ ...a, side: 1 - a.side }),
      [
        ['type', 'button'],
        ['keys', 'digit'],
        ['buttons', 'keys'],
      ],
      async (H, n) => {
        const pairs = Math.min(n.m, n.n);
        H.w.check((await count(H, '[data-ln-pair]')) === pairs, `banc: ${pairs} pair(s) left the bench`);
        H.w.check(/paire/.test(await say(H)), 'banc: Zéro says the pairs changed nothing');
      },
    ),
    image: bench(
      'image',
      'under',
      (a, n) => ({ k: a.k, d: n.a * a.k === a.d ? a.d + 1 : n.a * a.k }),
      [
        ['type', 'type'],
        ['keys', 'type'],
        ['buttons', 'type'],
      ],
      async (H) => {
        H.w.check(/jamaisnégative/.test(await say(H)), 'image: Zéro says the image is never negative');
      },
    ),
    commande: bench(
      'commande',
      'unfold',
      (a) => ({ ...a, down: a.down === 9 ? 8 : a.down + 1 }),
      [
        ['buttons', 'type', 'type', 'button'],
        ['keys', 'keys', 'keys', 'digit'],
        ['type', 'buttons', 'buttons', 'keys'],
      ],
      async (H, n) => {
        H.w.check(
          (await count(H, '[data-ln-lens]')) === n.m + n.n,
          `commande: HIS ${n.m + n.n} lenses are on the bench`,
        );
      },
    ),
    boites: bench(
      'boites',
      'count',
      (a) => ({ ...a, k: a.k + 1 }),
      [
        ['type', 'button'],
        ['type', 'digit'],
        ['type', 'keys'],
      ],
      async (H) => {
        H.w.check((await count(H, '[data-ln-tally]')) === 1, 'boites: the counter opened the boxes');
        H.w.check((await count(H, '[data-ln-lens]')) === 0, 'boites: no lens is laid one by one');
      },
    ),
  },
};
