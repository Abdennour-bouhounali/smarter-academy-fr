// The places of `prouver-avec-le-calcul-litteral` in « Le monde réglable » (kind `recipe`), played BY HAND by
// `e2e/tunable-world.mjs`. The walk reads what a student reads — the steps written on each slip, the rows drawn above
// the bench — and computes every answer itself by PLAYING the slip on numbers; it never reads the lesson's answers.
// In each place a WRONG answer first (a tray is opened, the plants are counted against HIS announcement, the right
// expression is not said, another question is dealt), then the right ones through the student's ways: digits typed,
// ↑ ↓, the − + buttons, the two word buttons; one launch at the end.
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
    if (how === 'buttons' && Math.abs(v - now) <= 12) {
      const label = v > now ? 'plus' : 'moins';
      for (let n = 0; n < Math.abs(v - now); n += 1)
        await H.click(`[data-rc-num="${name}"] button[aria-label="${label}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'keys' && Math.abs(v - now) <= 12) await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
    else await H.typeNumber(v);
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `recipe: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
/** The steps a student reads on a slip: [['plus', 3], ['times', 2]] — and the slip's lines say them in words. */
async function slip(H, id) {
  const raw = await attr(H, `[data-rc-card="${id}"]`, 'data-rc-steps');
  const steps = raw.split('|').map((s) => [s.split(':')[0], Number(s.split(':')[1])]);
  const lines = await H.page.locator(`[data-rc-card="${id}"] li`).allTextContents();
  H.w.check(
    lines.length === steps.length + 1 && /barquette/.test(lines[0]),
    `recipe: slip ${id} writes its ${steps.length} steps from one tray (${lines.join(' | ')})`,
  );
  steps.forEach(([op, n], i) => {
    const t = lines[i + 1] ?? '';
    const ok =
      op === 'times'
        ? /Double|Triple|Multiplie/.test(t)
        : (op === 'plus' ? /Ajoute/ : /Retire/).test(t) && t.includes(String(n));
    H.w.check(ok, `recipe: slip ${id}, step ${i + 1} in words (${t})`);
  });
  return steps;
}
/** A slip PLAYED on a tray of x plants. */
const play = (steps, x) => steps.reduce((v, [op, n]) => (op === 'plus' ? v + n : op === 'minus' ? v - n : v * n), x);
/** Its reduced form, read on two trays: a trays and b pots. */
const reduced = (steps) => ({ a: play(steps, 1) - play(steps, 0), b: play(steps, 0) });
const bench = async (H) => ({
  trays: await attr(H, '[data-rc-bench]', 'data-rc-trays'),
  pots: await attr(H, '[data-rc-bench]', 'data-rc-pots'),
  opened: await attr(H, '[data-rc-bench]', 'data-rc-opened'),
});

/** A miss: a tray was opened and counted against HIS announcement; nothing right is said; ANOTHER question. */
async function missed(H, name, before, { opened = true } = {}) {
  const off = await say(H);
  const s = await H.scene();
  H.w.check(s.run.ok === false, `${name}: his announcement does not hold`);
  H.w.check(!/faux/i.test(off) && off.length > 20, `${name}: Zéro says what the bench counts, never « faux »`);
  H.w.check(!/\dx[+-]|\dn[+-]|\(x|\(n\+\d\)=/.test(off), `${name}: no expression is said (${off.slice(0, 80)})`);
  if (opened) {
    H.w.check(/Onouvreunebarquette/.test(off), `${name}: a tray is opened`);
    H.w.check((await bench(H)).opened !== '', `${name}: the bench shows the opened tray`);
  }
  H.w.check((await count(H, '[data-rc-row="off"]')) >= 1, `${name}: his answer is kept, marked not equal`);
  await H.shot(`${name} — a wrong announcement played`, { now: true });
  await rest(H);
  const after = await H.scene();
  H.w.check(
    after.miss === 1 && JSON.stringify(after.nums) !== JSON.stringify(before),
    `${name}: a miss, ANOTHER question`,
  );
  H.w.check(after.frame === null && after.run === null, `${name}: the new question is not played yet`);
}

// ───────────────────────── the planting slip ─────────────────────────
async function fiche(H) {
  H.w.check(
    Boolean(await H.page.$('.rc-root [data-tw-zero="post"][data-tw-mount="foot"]')),
    'fiche: Zéro is in the greenhouse on foot — no scooter',
  );
  H.w.check((await count(H, '[data-rc-card]')) === 1, 'fiche: one slip above the bench');
  const b0 = await bench(H);
  H.w.check(b0.trays === '1' && b0.pots === '0', 'fiche: the bench starts with ONE closed tray');
  // —— a WRONG announcement first: the pots are not multiplied ——
  const before = (await H.scene()).nums;
  const s0 = await slip(H, 'A');
  const r0 = reduced(s0);
  const lazy = s0.reduce((v, [op, n]) => (op === 'plus' ? v + n : op === 'minus' ? v - n : v), 0);
  const wrong = lazy !== r0.b && lazy >= 0 ? lazy : r0.b + 1;
  await setHis(H, { a: r0.a, b: wrong }, ['type', 'buttons']);
  await H.shot('fiche — the pots not multiplied, before the launch');
  await launch(H);
  const x0 = Number((await bench(H)).opened);
  H.w.check(
    Number((await bench(H)).pots) === play(s0, x0),
    `fiche: the slip is played on the opened tray (${play(s0, x0)} plants for x = ${x0})`,
  );
  H.w.check((await say(H)).includes(`donne$${play(s0, x0)}$plants`), 'fiche: the count is said');
  await missed(H, 'fiche', before);
  let shown = false;
  const seen = new Set();
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'hold' || s.once) break;
    const steps = await slip(H, 'A');
    const r = reduced(steps);
    seen.add(`${r.a},${r.b}`);
    await setHis(H, r, n % 3 === 0 ? ['type', 'keys'] : n % 3 === 1 ? ['buttons', 'type'] : ['keys', 'buttons']);
    if (!shown) {
      shown = true;
      await H.shot('fiche — the bench announced');
      await launch(H);
      const b = await bench(H);
      H.w.check((await H.scene()).run.ok === true, 'fiche: the announcement holds');
      H.w.check(
        b.opened === '' && Number(b.trays) === r.a && Number(b.pots) === r.b,
        `fiche: the bench holds ${r.a} closed trays and ${r.b} pots`,
      );
      H.w.check(/commetul’annonçais/.test(await say(H)), 'fiche: what he found is said');
      H.w.check((await count(H, '[data-rc-row="ok"]')) >= 1, 'fiche: his answer is kept in the table');
      await H.shot('fiche — the slip played with the closed tray', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(seen.size >= 3, `fiche: three different slips were played (${[...seen].join(' ; ')})`);
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'fiche: ONE launch for the key');
  await setHis(H, reduced(await slip(H, 'A')), ['type']);
  await H.shot('fiche — the one-launch slip');
  await H.press('Enter');
}

// ───────────────────────── two slips ─────────────────────────
async function word(H, value, how) {
  if (how === 'click') await H.click(`[data-rc-num="v"] [data-rc-pick="${value}"]`);
  else {
    await focus(H, 'v');
    await H.press(value === 0 ? 'ArrowUp' : 'ArrowDown');
  }
  H.w.check((await H.scene()).his.v === value, `fiches: his word (${value}) by ${how}`);
}
async function twinAnswer(H, hows) {
  const A = reduced(await slip(H, 'A'));
  const B = reduced(await slip(H, 'B'));
  await setHis(H, { a1: A.a, b1: A.b, a2: B.a, b2: B.b }, hows);
  return { A, B, same: A.a === B.a && A.b === B.b };
}
async function fiches(H) {
  H.w.check((await count(H, '[data-rc-card]')) === 2, 'fiches: two slips above the bench');
  H.w.check((await count(H, '[data-rc-word] [data-rc-pick]')) === 2, 'fiches: his word has two buttons');
  // —— no word yet: nothing is played ——
  const before = (await H.scene()).nums;
  const t0 = await twinAnswer(H, ['type', 'buttons']);
  await H.press('Enter');
  await H.idle();
  H.w.check(
    (await H.scene()).tries === 0 && /Disd’abord/.test(await say(H)),
    'fiches: without his word, nothing is played',
  );
  // —— a WRONG word first: the forms are right, the conclusion is not ——
  await word(H, t0.same ? 1 : 0, 'click');
  await H.shot('fiches — two right forms, the wrong word');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'word', 'fiches: only his word is off');
  await missed(H, 'fiches', before, { opened: !t0.same });
  const met = new Set();
  let shown = false;
  let dark = false;
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'twin' || s.once) break;
    const t = await twinAnswer(H, n % 2 ? ['keys', 'type'] : ['type', 'buttons']);
    await word(H, t.same ? 0 : 1, n % 2 ? 'keys' : 'click');
    met.add(t.same);
    if (!dark) {
      dark = true;
      await H.theme();
      await H.shot('fiches — two slips announced (dark)');
      await H.theme();
    }
    if (!shown || (met.size === 2 && shown === 1)) {
      shown = shown ? 2 : 1;
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, `fiches: his forms and his word hold (same: ${t.same})`);
      const chips = await H.page.locator('[data-rc-chip]').allTextContents();
      H.w.check(chips.length === 2, `fiches: each slip shows what it leaves (${chips.join(' | ')})`);
      H.w.check((await bench(H)).opened === '', 'fiches: the trays stay closed — a proof for any tray');
      H.w.check(
        t.same ? /C’estprouvé/.test(await say(H)) : /nedonnentpastoujourslemêmenombre/.test(await say(H)),
        'fiches: the conclusion is said',
      );
      await H.shot(`fiches — the two slips played (${t.same ? 'always the same' : 'not always'})`, { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(met.size === 2, 'fiches: a pair that always agrees and a pair that does not were met');
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'fiches: ONE launch for the key');
  const t = await twinAnswer(H, ['type']);
  await word(H, t.same ? 0 : 1, 'click');
  await H.shot('fiches — the one-launch pair');
  await H.press('Enter');
}

// ───────────────────────── the counter-example ─────────────────────────
async function trays(H) {
  const A = await slip(H, 'A');
  const B = await slip(H, 'B');
  const xs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const agree = xs.filter((x) => play(A, x) === play(B, x));
  return { A, B, agree, apart: xs.filter((x) => !agree.includes(x)) };
}
async function contre(H) {
  const t0 = await trays(H);
  H.w.check(t0.agree.length === 1, `contre: the two slips agree for one tray only (${t0.agree})`);
  const asked = flat(await H.page.locator('[data-rc-ask]').innerText());
  H.w.check(/toujourspareil/.test(asked), 'contre: the claim is written');
  // —— the tray that was tried: it proves nothing, the question STAYS ——
  const before = (await H.scene()).nums;
  const x = t0.agree[0];
  await setHis(H, { x, l: play(t0.A, x), r: play(t0.B, x) }, ['type', 'type', 'buttons']);
  await launch(H);
  const open = await H.scene();
  H.w.check(open.run.open === true && open.run.ok === false, 'contre: both slips give the same number for that tray');
  H.w.check(/neprouverien/.test(await say(H)), 'contre: « an example that works proves nothing » is said');
  await H.shot('contre — a tray for which the slips agree', { now: true });
  await rest(H);
  const stay = await H.scene();
  H.w.check(
    stay.miss === 0 && JSON.stringify(stay.nums) === JSON.stringify(before),
    'contre: no miss, the same question',
  );
  // —— a WRONG computation: the second slip miscounted ——
  const y = t0.apart.find((v) => v > 0);
  await setHis(H, { x: y, l: play(t0.A, y), r: play(t0.B, y) + 1 }, ['keys', 'type', 'type']);
  await launch(H);
  H.w.check(/nedonnepastonnombre/.test(await say(H)), 'contre: the slip that does not give his number is named');
  await missed(H, 'contre', before, { opened: false });
  let shown = false;
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'counter' || s.once) break;
    const t = await trays(H);
    const z = t.apart[n % 2 ? t.apart.length - 1 : 0];
    await setHis(H, { x: z, l: play(t.A, z), r: play(t.B, z) }, n % 2 ? ['type'] : ['buttons', 'type', 'type']);
    if (!shown) {
      shown = true;
      await H.shot('contre — a counter-example announced');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, `contre: x = ${z} refutes the claim`);
      H.w.check(/Unseulcontre-exemplesuffit/.test(await say(H)), 'contre: one counter-example is enough, said');
      H.w.check(Number((await bench(H)).opened) === z, `contre: the tray of ${z} plants is opened`);
      await H.shot('contre — the counter-example played', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'contre: ONE launch for the key');
  const t = await trays(H);
  const z = t.apart[0];
  await setHis(H, { x: z, l: play(t.A, z), r: play(t.B, z) }, ['type']);
  await H.shot('contre — the one-launch counter-example');
  await H.press('Enter');
}

// ───────────────────────── the rows ─────────────────────────
/** The rows a student sees: one tray and i pots on the i-th row. */
async function rowsSeen(H) {
  const lines = await H.page.evaluate(() =>
    [...document.querySelectorAll('[data-rc-line]')].map((el) => [
      Number(el.dataset.rcTrays),
      Number(el.dataset.rcPots),
    ]),
  );
  H.w.check(
    lines.length >= 2 && lines.every(([t, p], i) => t === 1 && p === i),
    `rangees: each row has one pot more than the row before (${JSON.stringify(lines)})`,
  );
  return lines.length;
}
async function rangees(H) {
  H.w.check((await count(H, '[data-rc-card]')) === 0, 'rangees: no slip here, rows above the bench');
  // —— a WRONG sum first: the pots counted as one per row ——
  const before = (await H.scene()).nums;
  const k0 = await rowsSeen(H);
  await setHis(H, { a: k0, b: k0 === 2 ? 2 : k0 - 1 }, ['type', 'buttons']);
  await launch(H);
  await missed(H, 'rangees', before);
  let shown = false;
  for (let n = 0; n < 6; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'rows') break;
    const k = await rowsSeen(H);
    await setHis(H, { a: k, b: (k * (k - 1)) / 2 }, n % 2 ? ['keys', 'type'] : ['type', 'buttons']);
    if (!shown) {
      shown = true;
      await H.shot('rangees — the sum announced');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, `rangees: the sum of ${k} rows holds`);
      const b = await bench(H);
      H.w.check(
        Number(b.trays) === k && Number(b.pots) === (k * (k - 1)) / 2 && b.opened === '',
        `rangees: ${k} closed trays and ${(k * (k - 1)) / 2} pots are gathered on the bench`,
      );
      await H.shot('rangees — the rows gathered', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— equal rows ——
  await kindIs(H, 'equal');
  await settled(H);
  shown = false;
  const ks = new Set();
  for (let n = 0; n < 6; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'equal' || s.once) break;
    const k = await rowsSeen(H);
    ks.add(k);
    H.w.check(k % 2 === 1, `rangees: an odd number of rows (${k})`);
    await setHis(H, { c: (k - 1) / 2 }, [n % 2 ? 'keys' : 'buttons']);
    if (!shown) {
      shown = true;
      await H.theme();
      await H.shot('rangees — equal rows announced (dark)');
      await H.theme();
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, `rangees: ${k} equal rows hold`);
      const lines = await H.page.evaluate(() =>
        [...document.querySelectorAll('[data-rc-line]')].map((el) => Number(el.dataset.rcPots)),
      );
      H.w.check(
        lines.length === k && lines.every((p) => p === (k - 1) / 2),
        `rangees: every row now has ${(k - 1) / 2} pots (${lines})`,
      );
      H.w.check(/toujoursunmultiplede/.test(await say(H)), 'rangees: « always a multiple » is said');
      await H.shot('rangees — the rows made equal', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(ks.size === 2, `rangees: three rows and five rows were made equal (${[...ks]})`);
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'rangees: ONE launch for the key');
  const k = await rowsSeen(H);
  await setHis(H, { c: (k - 1) / 2 }, ['type']);
  await H.shot('rangees — the one-launch rows');
  await H.press('Enter');
}

export default {
  keptWorld: { word: 'dalles', id: 'slab-yard' },
  places: {
    echauffement: warmupWalk({ link: /^\/courses\/college\/(5e|4e|3e)\/nombres_calculs\//, questions: 6 }),
    'fiche-de-plantation': fiche,
    'deux-fiches': fiches,
    'contre-exemple': contre,
    rangees,
  },
};
