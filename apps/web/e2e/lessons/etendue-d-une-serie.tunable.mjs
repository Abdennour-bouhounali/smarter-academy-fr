// The places of `etendue-d-une-serie` in « Le monde réglable » (kind `scores`, « La fête du collège »: the basket
// stand), played BY HAND by `e2e/tunable-world.mjs`. The walk reads what a student reads — the score written under each
// column — and computes every answer itself (a range, a mean, a median); it never reads the lesson's answers. In each
// place a WRONG answer first (the stand plays it on the columns, tells no right number, deals another team), then the
// right ones through the student's ways: digits typed, ↑ ↓, the − + buttons, the two team buttons; one launch at the end.
import { flat, launch, rest, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

const once = async (H) => {
  await H.until(() => window.__tunable.state().scene?.once === true);
  await settled(H);
};
const kindIs = (H, kind) => H.until((k) => window.__tunable.state().scene?.kind === k, kind);
const say = async (H) => flat((await H.state()).say);
const count = (H, sel) => H.page.locator(sel).count();
const attr = (H, sel, name) => H.page.locator(sel).first().getAttribute(name);
const bar = (H) => H.page.locator('[data-sc-bar]').innerText();

// —— a series, computed by the walk ——
const sum = (s) => s.reduce((t, v) => t + v, 0);
const low = (s) => Math.min(...s);
const high = (s) => Math.max(...s);
const span = (s) => high(s) - low(s);
const mean = (s) => sum(s) / s.length;
const sorted = (s) => [...s].sort((a, b) => a - b);
const median = (s) => {
  const o = sorted(s);
  return o.length % 2 ? o[(o.length - 1) / 2] : (o[o.length / 2 - 1] + o[o.length / 2]) / 2;
};

/** The scores a student reads under the columns of a team, in the order they are written. */
const scores = (H, team = 0) =>
  H.page.evaluate(
    (t) =>
      [...document.querySelectorAll(`[data-sc-team="${t}"] [data-sc-col]`)]
        .sort((a, b) => Number(a.dataset.scCol) - Number(b.dataset.scCol))
        .map((c) => Number(c.dataset.scScore)),
    team,
  );
/** What the columns hold NOW, from left to right on the counter. */
const columns = (H) =>
  H.page.evaluate(() =>
    [...document.querySelectorAll('[data-sc-team="0"] [data-sc-col]')]
      .sort((a, b) => Number(a.dataset.scRank) - Number(b.dataset.scRank))
      .map((c) => ({ score: Number(c.dataset.scScore), now: Number(c.dataset.scNow) })),
  );

async function focus(H, name) {
  for (let k = 0; k < 6; k += 1) {
    if ((await H.scene()).handle === name) return;
    await H.press('ArrowRight');
  }
}
/** Sets his number handles to `want` (in this order), each by one of the student's ways. */
async function setHis(H, want, hows) {
  for (const [i, [name, v]] of Object.entries(want).entries()) {
    const now = (await H.scene()).his[name];
    if (v === now) continue;
    const how = hows[i % hows.length];
    if (how === 'buttons') {
      const label = v > now ? 'plus' : 'moins';
      for (let n = 0; n < Math.abs(v - now); n += 1)
        await H.click(`[data-sc-num="${name}"] button[aria-label="${label}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'keys') await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
    else await H.typeNumber(v);
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `scores: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
async function inStand(H, tag, teams = 1) {
  H.w.check(Boolean(await H.page.$('.sc-root')), `${tag}: he is at the basket stand`);
  H.w.check(Boolean(await H.page.$('[data-sc-host]')), `${tag}: the stand's host is there`);
  H.w.check(
    Boolean(await H.page.$('.sc-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.sc-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter at the fair`,
  );
  H.w.check((await count(H, '[data-sc-team]')) === teams, `${tag}: ${teams} team(s) on the counter`);
  const v = await scores(H);
  H.w.check(
    v.length >= 4 && v.every((x) => Number.isInteger(x) && x >= 0 && x <= 12),
    `${tag}: every player has a score out of twelve (${v})`,
  );
  const text = await H.page.locator('.sc-root').innerText();
  H.w.check(!/€|euro|prix/i.test(text), `${tag}: no money at the stand`);
}
/** A miss: HIS number was played on the columns; nothing right is said; ANOTHER team is dealt. */
async function missed(H, name, before, misses) {
  const off = await say(H);
  const s = await H.scene();
  H.w.check(s.run.ok === false, `${name}: his announcement does not hold`);
  H.w.check(!/faux/i.test(off) && off.length > 20, `${name}: Zéro says what the columns show, never « faux »`);
  H.w.check((await count(H, '[data-sc-row="off"]')) >= 1, `${name}: his answer is kept, marked off`);
  await H.shot(`${name} — a wrong announcement played`, { now: true });
  await rest(H);
  const after = await H.scene();
  H.w.check(
    after.miss === misses && JSON.stringify(after.nums) !== JSON.stringify(before),
    `${name}: a miss, ANOTHER team`,
  );
  H.w.check(after.frame === null && after.run === null, `${name}: the new team is not played yet`);
}

// ───────────────────────── the basket stand: the ribbon, then its name ─────────────────────────
async function panier(H) {
  await inStand(H, 'panier');
  H.w.check(!/tendue/i.test(await bar(H)), 'panier: the bar asks for the length of the ribbon — the word comes later');
  H.w.check(!/tendue/i.test((await H.state()).formula), 'panier: the formula line does not say the new word yet');
  // —— a WRONG length first: the greatest score ——
  const before = (await H.scene()).nums;
  const v0 = await scores(H);
  const wrong = low(v0) > 0 ? high(v0) : span(v0) - 1;
  await setHis(H, { e: wrong }, ['type']);
  await H.shot('panier — the greatest score announced as the length');
  await launch(H);
  H.w.check(
    Number(await attr(H, '[data-sc-ribbon]', 'data-sc-from')) === low(v0) &&
      Number(await attr(H, '[data-sc-ribbon]', 'data-sc-to')) === low(v0) + wrong,
    `panier: HIS ribbon is unrolled from the smallest score (${low(v0)} + ${wrong})`,
  );
  H.w.check(!/étendueest/.test(await say(H)), 'panier: no range is told after a miss');
  await missed(H, 'panier', before, 1);
  let shown = false;
  let named = false;
  const seen = [];
  for (let n = 0; n < 10; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'range' || s.once) break;
    if (s.goal === 1 && !named) {
      named = true;
      H.w.check(/Étendue/.test(await bar(H)), 'panier: once found, the length is called « étendue »');
      H.w.check(/étendue/.test((await H.state()).formula), 'panier: the formula line now says « étendue »');
    }
    const v = await scores(H);
    seen.push(span(v));
    await setHis(H, { e: span(v) }, n % 3 === 0 ? ['type'] : n % 3 === 1 ? ['buttons'] : ['keys']);
    if (!shown) {
      shown = true;
      await H.shot('panier — the length of the ribbon announced');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'panier: the ribbon reaches the tallest column');
      H.w.check(
        Number(await attr(H, '[data-sc-ribbon]', 'data-sc-from')) === low(v) &&
          Number(await attr(H, '[data-sc-ribbon]', 'data-sc-to')) === high(v),
        `panier: the ribbon goes from ${low(v)} to ${high(v)}`,
      );
      H.w.check(
        (await say(H)).includes(`l’étendueest$${high(v)}-${low(v)}=${span(v)}$`),
        'panier: the range is named and computed',
      );
      H.w.check((await count(H, '[data-sc-row="ok"]')) >= 1, 'panier: his answer is kept in the table');
      await H.shot('panier — the ribbon from the smallest score to the greatest', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(named, 'panier: the second part names the range');
  H.w.check(seen.length >= 4 && new Set(seen).size >= 3, `panier: several teams, several ranges (${seen})`);
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'panier: ONE launch for the key');
  await setHis(H, { e: span(await scores(H)) }, ['type']);
  await H.shot('panier — the one-launch team');
  await H.press('Enter');
}

// ───────────────────────── the sharing: the mean, then the median ─────────────────────────
async function partage(H) {
  await inStand(H, 'partage');
  // —— the mean: one ball too many per player first ——
  await kindIs(H, 'mean');
  await settled(H);
  const b0 = (await H.scene()).nums;
  const v0 = await scores(H);
  H.w.check(Number.isInteger(mean(v0)), `partage: the balls can be shared equally (${v0})`);
  await setHis(H, { m: mean(v0) + 1 }, ['type']);
  await H.shot('partage — a height one ball too high');
  await launch(H);
  H.w.check(
    Number(await attr(H, '[data-sc-line="mean"]', 'data-sc-at')) === mean(v0) + 1,
    'partage: HIS line is drawn across the columns',
  );
  H.w.check(/Ilmanque/.test(await say(H)), 'partage: balls are missing under his line');
  H.w.check(!/moyenneestde/.test(await say(H)), 'partage: no mean is told after a miss');
  await missed(H, 'partage (mean)', b0, 1);
  let shown = false;
  const means = [];
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'mean') break;
    const v = await scores(H);
    means.push(mean(v));
    await setHis(H, { m: mean(v) }, n % 2 ? ['buttons'] : ['type']);
    if (!shown) {
      shown = true;
      await H.shot('partage — the common height announced');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'partage: the columns are level');
      const cols = await columns(H);
      H.w.check(
        cols.every((c) => c.now === mean(v)),
        `partage: every column now holds ${mean(v)} balls (${cols.map((c) => c.now)})`,
      );
      H.w.check(
        (await say(H)).includes(`$${sum(v)}\\div${v.length}=${mean(v)}$`),
        'partage: the mean is written as a sharing',
      );
      await H.shot('partage — the balls shared equally', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(means.length >= 2, `partage: several teams shared (${means})`);
  // —— the median: the score written in the middle first ——
  await kindIs(H, 'median');
  await settled(H);
  const b1 = (await H.scene()).nums;
  const v1 = await scores(H);
  H.w.check(String(v1) !== String(sorted(v1)), `partage: the scores are not written in order (${v1})`);
  const mid = v1[Math.floor((v1.length - 1) / 2)];
  const wrong = mid !== median(v1) ? mid : median(v1) < 12 ? median(v1) + 1 : median(v1) - 1;
  await setHis(H, { d: wrong }, ['type']);
  await H.shot('partage — the score written in the middle announced');
  await launch(H);
  const lined = await columns(H);
  H.w.check(
    String(lined.map((c) => c.score)) === String(sorted(v1)),
    `partage: the columns line up from the smallest to the tallest (${lined.map((c) => c.score)})`,
  );
  H.w.check(Number(await attr(H, '[data-sc-line="median"]', 'data-sc-at')) === wrong, 'partage: HIS line is drawn');
  H.w.check(/soustaligne/.test(await say(H)), 'partage: the columns on each side of his line are counted');
  H.w.check(!/Lamédianeest/.test(await say(H)), 'partage: no median is told after a miss');
  await missed(H, 'partage (median)', b1, 2);
  shown = false;
  let dark = false;
  const parity = new Set();
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'median') break;
    const v = await scores(H);
    parity.add(v.length % 2);
    await setHis(H, { d: median(v) }, n % 2 ? ['keys'] : ['type']);
    if (!dark) {
      dark = true;
      await H.theme();
      await H.shot('partage — a median announced (dark)');
      await H.theme();
    }
    if (!shown) {
      shown = true;
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'partage: his line shares the team in two halves');
      H.w.check((await say(H)).includes(`Lamédianeest$${median(v)}$`), 'partage: the median is said');
      await H.shot('partage — the columns in order, the middle one', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— one launch: both ——
  await once(H);
  H.w.check((await H.scene()).kind === 'both', 'partage: the last team asks for both');
  H.w.check((await H.state()).battery?.cells === 1, 'partage: ONE launch for the key');
  H.w.check((await count(H, '[data-sc-bar] [data-sc-num]')) === 2, 'partage: two numbers to set');
  const v = await scores(H);
  await setHis(H, { m: mean(v), d: median(v) }, ['type', 'buttons']);
  await H.shot('partage — the one-launch team');
  await H.press('Enter');
}

// ───────────────────────── the duel: the same mean, two ranges ─────────────────────────
async function word(H, value, how) {
  if (how === 'click') await H.click(`[data-sc-num="v"] [data-sc-pick="${value}"]`);
  else {
    await focus(H, 'v');
    await H.press(value === 0 ? 'ArrowUp' : 'ArrowDown');
  }
  H.w.check((await H.scene()).his.v === value, `duel: his word (${value}) by ${how}`);
}
async function teams(H) {
  const a = await scores(H, 0);
  const b = await scores(H, 1);
  H.w.check(mean(a) === mean(b), `duel: the two teams have the same mean (${mean(a)}, ${mean(b)})`);
  return { a, b, calm: span(a) < span(b) ? 0 : 1 };
}
async function duel(H) {
  await inStand(H, 'duel', 2);
  H.w.check((await count(H, '[data-sc-num="v"] [data-sc-pick]')) === 2, 'duel: his word has two buttons');
  // —— no word yet: nothing is played ——
  const before = (await H.scene()).nums;
  const t0 = await teams(H);
  await setHis(H, { ea: span(t0.a), eb: span(t0.b) }, ['type', 'buttons']);
  await H.press('Enter');
  await H.idle();
  H.w.check(
    (await H.scene()).tries === 0 && /Choisisd’abord/.test(await say(H)),
    'duel: without his word, nothing is played',
  );
  // —— a WRONG word first: the two ranges are right, the conclusion is not ——
  await word(H, 1 - t0.calm, 'click');
  await H.shot('duel — two right ranges, the wrong team');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'word', 'duel: only his word is off');
  H.w.check((await count(H, '[data-sc-ribbon]')) === 2, 'duel: both ribbons are unrolled');
  H.w.check(!/c’estl’équipelaplusrégulière/.test(await say(H)), 'duel: the more regular team is not told');
  await missed(H, 'duel', before, 1);
  let shown = false;
  const sides = new Set();
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'duel' || s.once) break;
    const t = await teams(H);
    sides.add(t.calm);
    await setHis(H, { ea: span(t.a), eb: span(t.b) }, n % 2 ? ['keys', 'type'] : ['type', 'buttons']);
    await word(H, t.calm, n % 2 ? 'keys' : 'click');
    if (!shown) {
      shown = true;
      await H.shot('duel — the two ranges and the more regular team');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'duel: his comparison holds');
      H.w.check(/c’estl’équipelaplusrégulière/.test(await say(H)), 'duel: the more regular team is said');
      H.w.check((await say(H)).includes('mêmemoyenne'), 'duel: the same mean is recalled');
      await H.shot('duel — two ribbons, the shorter one wins', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(sides.size >= 1, `duel: the more regular side (${[...sides]})`);
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'duel: ONE launch for the key');
  const t = await teams(H);
  await setHis(H, { ea: span(t.a), eb: span(t.b) }, ['type']);
  await word(H, t.calm, 'click');
  await H.theme();
  await H.shot('duel — the one-launch duel (dark)');
  await H.theme();
  await H.press('Enter');
}

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/(5e|4e)\/donnees_probabilites\/statistiques-(5e|4e)$/,
      questions: 6,
    }),
    'tir-au-panier': panier,
    'partage-des-balles': partage,
    'duel-des-equipes': duel,
  },
};
