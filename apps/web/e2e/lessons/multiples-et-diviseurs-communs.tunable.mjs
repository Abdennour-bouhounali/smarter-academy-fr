// The places of `multiples-et-diviseurs-communs` in « Le monde réglable » (kind `rhythm`, « Le fantôme »), played BY HAND
// by `e2e/tunable-world.mjs`. The walk computes every meeting itself (the smallest common multiple by walking the
// multiples, the longest piece by trying lengths — never read from the lesson); it plants a WRONG flag first (the ghost
// moment, then new numbers), then the right ones, through the student's ways: digits typed, ↑ ↓ (⇧ for tens), the
// flag's ◂ ▸ buttons, the flag DRAGGED on the clock line; ← → between his flags; one launch on the big numbers.
const first = (ns) => {
  const top = Math.max(...ns);
  for (let m = top; ; m += top) if (ns.every((n) => m % n === 0)) return m;
};
const longest = ([a, b]) => {
  for (let d = Math.min(a, b); d >= 1; d -= 1) if (a % d === 0 && b % d === 0) return d;
  return 1;
};
/** What the student types or reads for time t: a day number on a day axis, else t. */
const shownOf = (s, t) => (s.axis === 'day' && s.kind !== 'share' ? t + 1 : t);
/** The right flags of the goal in play (in clock time t). */
const rightOf = (s) => {
  if (s.kind === 'share') return [longest(s.nums)];
  if (s.kind === 'all') return s.flags.map((_, k) => (k + 1) * first(s.nums));
  return [first(s.nums)];
};
const flat = (x) => String(x).replace(/[\s  ]/g, '');

/** Moves the handle in focus to `i` with ← →. */
async function focus(H, i) {
  for (let g = 0; g < 6; g += 1) {
    const s = await H.scene();
    if (s.handle === s.handles[i]) return;
    await H.press('ArrowRight');
  }
}

/** Sets flag i to time t: 'type' digits, 'keys' ↑ ↓ (⇧ tens), 'buttons' ◂ ▸, 'drag' the flag on the clock line. */
async function setFlag(H, i, t, how, label) {
  await focus(H, i);
  if (how === 'type') {
    const s = await H.scene();
    await H.typeNumber(shownOf(s, t));
  } else if (how === 'keys') {
    let d = t - (await H.scene()).flags[i];
    while (Math.abs(d) >= 10) {
      await H.press(d > 0 ? 'Shift+ArrowUp' : 'Shift+ArrowDown');
      d += d > 0 ? -10 : 10;
    }
    if (d) await H.press(d > 0 ? 'ArrowUp' : 'ArrowDown', Math.abs(d));
  } else if (how === 'buttons' || how === 'drag') {
    if (how === 'drag') {
      const s = await H.scene();
      const box = await H.page.locator(`[data-rh-flag="${i}"] rect`).first().boundingBox();
      // the canvas is 478 units high, as wide as the scene (W units), scaled by k: the line runs from 200 to W − 48
      const cv = await H.page.locator('.rh-canvas').boundingBox();
      const k = cv.height / 478;
      const x = cv.x + (200 + (t / s.span) * (cv.width / k - 248)) * k;
      const [ax, ay] = [box.x + box.width / 2, box.y + box.height * 0.6];
      await H.page.mouse.move(ax, ay);
      await H.page.mouse.down();
      await H.page.mouse.move((ax + x) / 2, ay, { steps: 6 });
      const mid = (await H.scene()).flags[i];
      await H.page.mouse.move(x, ay, { steps: 6 });
      await H.page.mouse.up();
      await H.page.waitForTimeout(250);
      const got = (await H.scene()).flags[i];
      H.w.check(
        mid !== s.flags[i] && Math.abs(got - t) <= Math.max(2, s.span / 100),
        `${label}: the flag follows the pointer (${s.flags[i]} → ${mid} → ${got}, aimed at ${t})`,
      );
    }
    for (let g = 0; g < 40; g += 1) {
      const d = t - (await H.scene()).flags[i];
      if (!d) break;
      await H.click(`[data-rh-step="${i}${d > 0 ? '+' : '-'}"]`);
    }
  }
  const now = (await H.scene()).flags[i];
  H.w.check(now === t, `${label}: flag ${i + 1} planted at ${t} (${how})`);
}

/** A wrong flag: launched, the ghost moment, a neutral sentence, NEW numbers; the meeting never shown. */
async function wrongFirst(H, label, wrongT) {
  const s = await H.scene();
  const right = rightOf(s)[0];
  await setFlag(H, 0, wrongT, 'type', `${label} (wrong)`);
  const before = await H.state();
  H.w.check(
    !flat(before.formula).includes(`=${right}`) && !flat(before.say).includes(String(right)),
    `${label}: before the launch, nothing shows the meeting (${right})`,
  );
  await H.shot(`${label} — his flag, before the launch`);
  await H.press('Enter');
  await H.until(() => window.__tunable.state().scene?.ghost != null, null, 20000);
  await H.page.waitForTimeout(700);
  const g = await H.scene();
  const share = s.kind === 'share';
  if (!share) H.w.check(g.ghost.T === wrongT && !g.ghost.together, `${label}: the ghosts stand at HIS flag, apart`);
  // while the ghosts stand, the card already says what happened at HIS flag — not the opening instruction, not the meeting
  const during = await H.state();
  H.w.check(
    flat(during.say) !== flat(before.say) && !flat(during.say).includes(String(right)),
    `${label}: at the ghost moment the card tells his flag's outcome (${flat(during.say).slice(0, 80)})`,
  );
  await H.shot(`${label} — the ghost moment`, { now: true });
  // the run stopped at his flag: no stop beyond it was passed
  H.w.check(
    share || g.passed.every((l) => l.every((x) => x <= wrongT)),
    `${label}: time stopped at his flag — nothing beyond it is drawn`,
  );
  await H.idle();
  const after = await H.state();
  const sc = after.scene;
  H.w.check(sc.miss >= 1, `${label}: a miss`);
  H.w.check(JSON.stringify(sc.nums) !== JSON.stringify(s.nums), `${label}: NEW numbers dealt (${s.nums} → ${sc.nums})`);
  H.w.check(!/\bfaux\b/i.test(after.say), `${label}: never « faux »`);
  return after;
}

/** Plays the goals of the place in play until its card: wrong first where asked, then rotating the ways. */
async function play(H, label, { wrong = {}, ways = ['type', 'keys', 'buttons', 'drag'], dark = false } = {}) {
  let n = 0;
  const wronged = new Set();
  for (let guard = 0; guard < 30; guard += 1) {
    const st = await H.state();
    if (st.card) return;
    const s = st.scene;
    if (!s || s.done || s.running) {
      await H.page.waitForTimeout(400);
      continue;
    }
    const tag = `${label} goal ${s.goal + 1} (${s.kind})`;
    if (wrong[s.goal] != null && !wronged.has(s.goal)) {
      wronged.add(s.goal);
      await wrongFirst(H, tag, wrong[s.goal](s));
      continue;
    }
    if (s.kind === 'once') {
      H.w.check(st.battery?.cells === 1, `${tag}: ONE launch`);
      await H.shot(`${tag} — the one-launch goal`);
      await setFlag(H, 0, rightOf(s)[0], 'type', tag);
      await H.press('Enter');
      await H.until(() => window.__tunable.state().scene?.t > 0, null, 10000);
      await H.idle();
      continue;
    }
    if (s.kind === 'set') {
      const [fixed, target] = [s.nums[0], s.target];
      await H.shot(`${tag} — the gold flag, before`);
      for (let g = 0; g < 40; g += 1) {
        const p = (await H.scene()).period;
        if (first([p, fixed]) === target) break;
        await H.click('[data-rh-period="+"]');
      }
      const p = (await H.scene()).period;
      H.w.check(first([p, fixed]) === target, `${tag}: the tram set to every ${p} min (buttons)`);
      await H.pull();
      continue;
    }
    const want = rightOf(s);
    for (const [i, t] of want.entries()) {
      const how = ways[n % ways.length];
      // the buttons step one by one: on a long clock they are a fine tune after a drag
      await setFlag(H, i, t, how === 'buttons' && Math.abs(t - s.flags[i]) > 25 ? 'drag' : how, tag);
      n += 1;
    }
    if (dark && n <= want.length) {
      await H.theme();
      await H.shot(`${tag} — dark theme`);
      await H.theme();
    }
    await H.pull();
  }
}

export default {
  keptWorld: {
    word: 'iles',
    id: 'divisor-isles',
    // the isles already played (their first bridge, two stars): the road must leave them exactly so (one slot per world)
    seed: { v: 1, stage: 1, keys: [], stars: { 'pilier-quai': 2 }, at: 1764000000000 },
    stars: { 'pilier-quai': 2 },
  },
  places: {
    async bus(H) {
      // a flag one minute before the meeting: the lines are not both at a stop
      await play(H, 'bus', { wrong: { 0: (s) => first(s.nums) - 1 } });
    },
    async phares(H) {
      // the night coast alive before any launch (light theme = dusk), a launch mid-sweep, both lighthouses together
      const flashTogether = async (tag) => {
        const s = await H.scene();
        await setFlag(H, 0, rightOf(s)[0], 'type', tag);
        await H.press('Enter');
        await H.until(() => window.__tunable.state().scene?.t > 0, null, 10000);
        if (s.kind !== 'once') {
          await H.page.waitForTimeout(900);
          await H.shot(`${tag} — mid-sweep`, { now: true });
        }
        await H.until(() => window.__tunable.state().scene?.ghost?.together === true, null, 30000);
        await H.page.waitForTimeout(150);
        await H.shot(`${tag} — both flash together`, { now: true });
        await H.idle();
      };
      await H.shot('phares — light, the beams sweep before the launch', { now: true });
      await flashTogether('phares light');
      await H.theme();
      await H.shot('phares — dark, the beams sweep before the launch', { now: true });
      await flashTogether('phares dark');
      await H.theme();
      await play(H, 'phares', { ways: ['type', 'drag', 'keys'], dark: true });
    },
    async station(H) {
      await play(H, 'station', { ways: ['keys', 'type'] });
    },
    async rubans(H) {
      // a piece that cuts both ribbons, but not the longest: the share is run, then new ribbons
      await play(H, 'rubans', { wrong: { 0: (s) => longest(s.nums) / 2 }, ways: ['type', 'buttons'] });
    },
    async gardiens(H) {
      await play(H, 'gardiens', { ways: ['type', 'keys'] });
    },
  },
};
