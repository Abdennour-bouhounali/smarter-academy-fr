// The places of `probabilite-une-epreuve` in « Le monde réglable » (kind `chance`, « La fête du collège »: the wheel
// of colours, the duck pond, the wheel of stars), played BY HAND by `e2e/tunable-world.mjs`. The walk reads what a
// student reads — the colour of every sector or duck, the ticks of the rim, the event named on the formula line — and
// computes every answer itself; it never reads the lesson's answers. In each place a WRONG answer first (the stand
// plays it, tells no right number, deals another question), then the right ones through the student's ways: digits
// typed, ↑ ↓, the − + buttons, the two word buttons; one launch at the end.
import { flat, launch, rest, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

/** The colours a student names, in the order of the stand's palette. */
const NAMES = ['rouge', 'bleu', 'vert', 'jaune', 'violet', 'rose', 'blanc', 'étoile'];
const say = async (H) => flat((await H.state()).say);
const count = (H, sel) => H.page.locator(sel).count();
const sum = (s) => s.reduce((t, v) => t + v, 0);

/** What stands in front of him: every sector (or duck), its colour and the equal parts it covers. */
const pieces = (H) =>
  H.page.evaluate(() =>
    [...document.querySelectorAll('[data-ch-piece]')].map((p) => ({
      c: Number(p.dataset.chColour),
      parts: Number(p.dataset.chParts),
    })),
  );
/** The equal parts of each colour, by colour. */
const tally = (P) => {
  const t = {};
  for (const p of P) t[p.c] = (t[p.c] ?? 0) + p.parts;
  return t;
};
const totalOf = (P) => sum(P.map((p) => p.parts));
/** The event named on the formula line: « p(jaune) », « p(rouge ou bleu) », « p(étoile) ». */
const eventOf = async (H) => {
  const formula = String((await H.state()).formula);
  const named = /p\(\\text\{([^}]*)\}\)/.exec(formula)?.[1] ?? '';
  const event = named.split(' ou ').map((w) => NAMES.indexOf(w.trim()));
  H.w.check(event.length >= 1 && event.every((c) => c >= 0), `the event is named on the formula line (${named})`);
  return event;
};
const favOf = (P, event) => sum(P.filter((p) => event.includes(p.c)).map((p) => p.parts));

async function focus(H, name) {
  for (let k = 0; k < 4; k += 1) {
    if ((await H.scene()).handle === name) return;
    await H.press('ArrowRight');
  }
}
/** Sets his handles to `want` (in this order), each by one of the student's ways. */
async function setHis(H, want, hows) {
  for (const [i, [name, v]] of Object.entries(want).entries()) {
    const now = (await H.scene()).his[name];
    if (v === now) continue;
    const how = hows[i % hows.length];
    if (name === 'e') {
      if (how === 'keys') {
        await focus(H, 'e');
        await H.press(v === 1 ? 'ArrowUp' : 'ArrowDown');
      } else await H.click(`[data-ch-pick="${v}"]`);
      continue;
    }
    if (how === 'buttons') {
      const label = v > now ? 'plus' : 'moins';
      for (let n = 0; n < Math.abs(v - now); n += 1)
        await H.click(`[data-ch-num="${name}"] button[aria-label="${label}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'keys') await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
    else await H.typeNumber(v);
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `chance: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
async function inStand(H, tag, skin) {
  H.w.check(
    (await H.page.locator('.ch-root').getAttribute('data-ch-skin')) === skin,
    `${tag}: he is at the stand (${skin})`,
  );
  H.w.check(Boolean(await H.page.$('[data-ch-host]')), `${tag}: the stand's host is there`);
  H.w.check(
    Boolean(await H.page.$('.ch-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.ch-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter at the fair`,
  );
  const text = await H.page.locator('.ch-root').innerText();
  H.w.check(!/€|euro|prix|gagn|\blot\b/i.test(text), `${tag}: no money, nothing to win at the stand`);
  const P = await pieces(H);
  H.w.check(
    Number(await H.page.locator('[data-ch-stand]').getAttribute('data-ch-total')) === totalOf(P),
    `${tag}: the stand shows all its equal parts (${totalOf(P)})`,
  );
}
/** A miss: HIS answer was played on the stand; nothing right is said; ANOTHER question is dealt. */
async function missed(H, name, before, misses, hidden = []) {
  const off = await say(H);
  const s = await H.scene();
  H.w.check(s.run.ok === false, `${name}: his announcement does not hold`);
  H.w.check(!/faux/i.test(off) && off.length > 20, `${name}: Zéro says what the stand shows, never « faux »`);
  for (const t of hidden) H.w.check(!off.includes(t), `${name}: the right answer (${t}) is not told`);
  H.w.check((await count(H, '[data-ch-row="off"]')) >= 1, `${name}: his answer is kept, marked off`);
  await H.shot(`${name} — a wrong announcement played`, { now: true });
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
    const want = await answer(await pieces(H));
    await setHis(H, want, hows[n % hows.length]);
    if (first) {
      first = false;
      if (before) await H.shot(before);
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, `${tag}: his announcement holds (${JSON.stringify(want)})`);
      H.w.check((await count(H, '[data-ch-row="ok"]')) >= 1, `${tag}: his answer is kept in the table`);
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

// ───────────────────────── the wheel of colours: outcomes, then their chances ─────────────────────────
async function couleurs(H) {
  await inStand(H, 'couleurs', 'wheel');
  H.w.check((await count(H, '[data-ch-wheel="whole"]')) === 1, 'couleurs: the wheel shows its sectors, not cut');
  H.w.check(
    !/équiprobable|probabilité/i.test(`${(await H.state()).formula} ${(await H.state()).say}`),
    'couleurs: no new word before the outcomes are counted',
  );
  // —— a WRONG count first: the equal parts counted as outcomes ——
  const s0 = await H.scene();
  const P0 = await pieces(H);
  const have0 = Object.keys(tally(P0)).length;
  H.w.check(totalOf(P0) > have0, `couleurs: more equal parts than colours (${totalOf(P0)} / ${have0})`);
  await setHis(H, { n: totalOf(P0) }, ['type']);
  await H.shot('couleurs — the parts counted as outcomes');
  await launch(H);
  H.w.check((await count(H, '[data-ch-mark]')) === have0, `couleurs: the ${have0} colours of the wheel are flagged`);
  H.w.check(/Touteslescouleurssontcomptées/.test(await say(H)), 'couleurs: the colours run out before his number');
  await missed(H, 'couleurs', s0.nums, 1);
  await through(H, 'couleurs', 0, (P) => ({ n: Object.keys(tally(P)).length }), [['type'], ['buttons'], ['keys']], {
    before: 'couleurs — the outcomes announced',
    shown: async (want) => {
      H.w.check((await count(H, '[data-ch-mark]')) === want.n, 'couleurs: one flag per colour');
      H.w.check(/issuespossibles/.test(await say(H)), 'couleurs: the outcomes are named');
    },
    after: 'couleurs — every colour flagged',
  });
  // —— do they have the same chances? ——
  await goalIs(H, 1);
  H.w.check((await count(H, '[data-ch-pick]')) === 2, 'couleurs: two words to choose from');
  H.w.check(!/équiprobable/i.test(await H.page.locator('[data-ch-bar]').innerText()), 'couleurs: plain words first');
  const fair = (P) => {
    const t = Object.values(tally(P));
    return { n: t.length, e: t.every((k) => k === t[0]) ? 1 : 0 };
  };
  // no word chosen: nothing is played
  const P1 = await pieces(H);
  await setHis(H, { n: fair(P1).n }, ['type']);
  await H.press('Enter');
  await H.idle();
  H.w.check(
    (await H.scene()).tries === 0 && /Disd’abord/.test(await say(H)),
    'couleurs: without his word on the chances, nothing is played',
  );
  // a WRONG word first: the right count, the other word
  const s1 = await H.scene();
  await setHis(H, { n: fair(P1).n, e: 1 - fair(P1).e }, ['type', 'click']);
  await H.shot('couleurs — the other word on the chances');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'fair', 'couleurs: only his word on the chances is off');
  H.w.check((await count(H, '[data-ch-wheel="cut"]')) === 1, 'couleurs: the wheel is cut in its equal parts');
  H.w.check(
    (await count(H, '[data-ch-tally]')) === fair(P1).n,
    'couleurs: every colour is given its number of parts on the board',
  );
  H.w.check(/Coupéeenpartségales/.test(await say(H)), 'couleurs: Zéro says what the cut wheel shows');
  await missed(H, 'couleurs (chances)', s1.nums, 2);
  const words = new Set();
  await through(
    H,
    'couleurs (chances)',
    1,
    (P) => (words.add(fair(P).e), fair(P)),
    [
      ['type', 'click'],
      ['buttons', 'keys'],
      ['keys', 'click'],
    ],
    {
      before: 'couleurs — outcomes and chances announced',
      shown: async (want) => {
        H.w.check((await count(H, '[data-ch-wheel="cut"]')) === 1, 'couleurs: the wheel is cut');
        H.w.check((await count(H, '[data-ch-tally]')) === want.n, 'couleurs: the board counts each colour');
      },
      after: 'couleurs — the wheel cut, the parts of each colour',
    },
  );
  H.w.check(words.size === 2, 'couleurs: wheels of both sorts are met (same chances, not the same)');
  // —— one launch: the word « équiprobables » ——
  await goalIs(H, 2);
  H.w.check((await H.scene()).once === true, 'couleurs: the last wheel is a one-launch one');
  H.w.check((await H.state()).battery?.cells === 1, 'couleurs: ONE launch for the key');
  H.w.check(
    /équiprobables/.test(await H.page.locator('[data-ch-bar]').innerText()),
    'couleurs: the word is on the bar',
  );
  await setHis(H, fair(await pieces(H)), ['type', 'click']);
  await H.shot('couleurs — the one-launch wheel');
  await H.press('Enter');
}

// ───────────────────────── the pond: favourable over possible ─────────────────────────
async function canards(H) {
  await inStand(H, 'canards', 'pond');
  H.w.check((await count(H, '[data-ch-pond]')) === 1, 'canards: a pond of ducks');
  H.w.check((await count(H, '[data-ch-bar] [data-ch-num]')) === 2, 'canards: two numbers to set');
  const right = async (P) => ({ a: favOf(P, await eventOf(H)), n: totalOf(P) });
  // —— a WRONG probability first: the other ducks as the denominator ——
  const s0 = await H.scene();
  const P0 = await pieces(H);
  const r0 = await right(P0);
  H.w.check(
    P0.every((p) => p.parts === 1),
    'canards: every duck is one outcome',
  );
  await setHis(H, { a: r0.a, n: r0.n - r0.a }, ['type', 'type']);
  await H.shot('canards — the other ducks as the possible outcomes');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'total', 'canards: only his possible outcomes are off');
  H.w.check((await count(H, '[data-ch-tick="ticked"]')) === r0.a, `canards: HIS ${r0.a} favourable ducks are ticked`);
  H.w.check(/Tesissuesfavorablestiennent/.test(await say(H)), 'canards: his favourable outcomes are acknowledged');
  await missed(H, 'canards', s0.nums, 1, [`{${r0.n}}`]);
  await through(
    H,
    'canards',
    0,
    right,
    [
      ['type', 'type'],
      ['buttons', 'type'],
      ['keys', 'type'],
    ],
    {
      before: 'canards — favourable and possible outcomes announced',
      shown: async (want) => {
        H.w.check((await count(H, '[data-ch-tick="ticked"]')) === want.a, 'canards: the favourable ducks are ticked');
        H.w.check((await count(H, '[data-ch-count]')) === want.n, 'canards: every duck is numbered');
        H.w.check(
          (await say(H)).includes(`\\dfrac{${want.a}}{${want.n}}`),
          'canards: the probability is written as a fraction',
        );
      },
      after: 'canards — the ducks ticked and counted',
    },
  );
  // —— two colours: one colour only counted first ——
  await goalIs(H, 1);
  const s1 = await H.scene();
  const P1 = await pieces(H);
  const e1 = await eventOf(H);
  H.w.check(e1.length === 2, 'canards: an event of two colours');
  const one = favOf(P1, [e1[0]]);
  await setHis(H, { a: one, n: totalOf(P1) }, ['type', 'type']);
  await H.shot('canards — one colour of the two counted');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'fav', 'canards: his favourable outcomes are off');
  H.w.check(/ilenresteàcocher/.test(await say(H)), 'canards: favourable ducks are left');
  await missed(H, 'canards (two colours)', s1.nums, 2, [`$${favOf(P1, e1)}$`]);
  await through(
    H,
    'canards (two colours)',
    1,
    right,
    [
      ['type', 'type'],
      ['keys', 'type'],
    ],
    {
      before: 'canards — two colours announced',
      after: 'canards — the ducks of both colours ticked',
    },
  );
  // —— one launch ——
  await goalIs(H, 2);
  H.w.check((await H.state()).battery?.cells === 1, 'canards: ONE launch for the key');
  await setHis(H, await right(await pieces(H)), ['type', 'type']);
  await H.theme();
  await H.shot('canards — the one-launch pond (dark)');
  await H.theme();
  await H.press('Enter');
}

// ───────────────────────── the wheel of stars: equal parts, then the contrary event ─────────────────────────
async function etoiles(H) {
  await inStand(H, 'étoiles', 'wheel');
  const right = async (P) => ({ a: favOf(P, await eventOf(H)), n: totalOf(P) });
  // —— a WRONG probability first: the colours counted, not the equal parts ——
  const s0 = await H.scene();
  const P0 = await pieces(H);
  const e0 = await eventOf(H);
  H.w.check(
    P0.some((p) => p.parts > 1),
    'étoiles: a wheel of sectors that cover several parts',
  );
  await setHis(H, { a: e0.length, n: Object.keys(tally(P0)).length }, ['type', 'type']);
  await H.shot('étoiles — the colours counted, not the parts');
  await launch(H);
  H.w.check((await count(H, '[data-ch-wheel="cut"]')) === 1, 'étoiles: the wheel is cut in its equal parts');
  H.w.check((await H.scene()).run.ok === false, 'étoiles: one colour of three is not one chance in three');
  await missed(H, 'étoiles', s0.nums, 1, [`\\dfrac{${favOf(P0, e0)}}{${totalOf(P0)}}`]);
  await through(
    H,
    'étoiles',
    0,
    right,
    [
      ['type', 'type'],
      ['buttons', 'type'],
    ],
    {
      before: 'étoiles — the equal parts announced',
      shown: async (want) => {
        H.w.check((await count(H, '[data-ch-wheel="cut"]')) === 1, 'étoiles: the wheel is cut');
        H.w.check((await count(H, '[data-ch-tick="ticked"]')) === want.a, 'étoiles: the favourable parts are ticked');
      },
      after: 'étoiles — the wheel cut, its parts ticked',
    },
  );
  // —— the contrary: the event itself announced first ——
  await goalIs(H, 1);
  H.w.check((await count(H, '[data-ch-bar="contrary"]')) === 1, 'étoiles: the bar asks for the contrary event');
  H.w.check(/contraire/.test(await say(H)), 'étoiles: the contrary event is named');
  const not = async (P) => ({ a: totalOf(P) - favOf(P, await eventOf(H)), n: totalOf(P) });
  const s1 = await H.scene();
  const P1 = await pieces(H);
  const n1 = await not(P1);
  H.w.check(
    flat((await H.state()).formula).includes(`\\dfrac{${n1.n - n1.a}}{${n1.n}}`),
    'étoiles: the probability of the event is given on the formula line',
  );
  await setHis(H, { a: n1.n - n1.a, n: n1.n }, ['type', 'type']);
  await H.shot('étoiles — the event announced for its contrary');
  await launch(H);
  H.w.check((await H.scene()).run.why === 'rest', 'étoiles: his numerator is off');
  H.w.check((await count(H, '[data-ch-turn]')) === 1, 'étoiles: one turn of the wheel is laid on the board');
  H.w.check((await count(H, '[data-ch-cell="empty"]')) >= 1, 'étoiles: his parts leave room on the turn');
  H.w.check(/nefontpasletourdelaroue/.test(await say(H)), 'étoiles: the two do not go round the wheel');
  await missed(H, 'étoiles (contrary)', s1.nums, 2, [`{${n1.a}}`]);
  await through(
    H,
    'étoiles (contrary)',
    1,
    not,
    [
      ['type', 'type'],
      ['keys', 'type'],
    ],
    {
      before: 'étoiles — the contrary event announced',
      shown: async (want) => {
        H.w.check((await count(H, '[data-ch-cell="empty"]')) === 0, 'étoiles: the turn is full');
        H.w.check((await count(H, '[data-ch-cell="his"]')) === want.a, 'étoiles: HIS parts fill what the event left');
        H.w.check(/=1\$/.test(await say(H)), 'étoiles: the two probabilities add up to 1');
      },
      after: 'étoiles — the event and its contrary go round the wheel',
    },
  );
  // —— one launch ——
  await goalIs(H, 2);
  H.w.check((await H.state()).battery?.cells === 1, 'étoiles: ONE launch for the key');
  await setHis(H, await not(await pieces(H)), ['type', 'type']);
  await H.theme();
  await H.shot('étoiles — the one-launch wheel (dark)');
  await H.theme();
  await H.press('Enter');
}

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/(5e|4e)\/(donnees_probabilites\/probabilites|nombres_calculs\/nombres-rationnels)-(5e|4e)$/,
      questions: 6,
    }),
    'roue-des-couleurs': couleurs,
    'peche-aux-canards': canards,
    'roue-aux-etoiles': etoiles,
  },
};
