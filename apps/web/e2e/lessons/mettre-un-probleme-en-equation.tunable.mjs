// The places of `mettre-un-probleme-en-equation` in « Le monde réglable » (kinds `lock` then `scale`), played BY HAND by
// `e2e/tunable-world.mjs`. The walk reads what a student reads — the keeper's words, the sacks and the weights ON the
// pans, the customer's sentence — and computes every answer itself (the minute two basins are level by walking the
// minutes, the weight of a sack by trying the kilograms); it never reads the lesson's answers. In each place a WRONG
// announcement first (the world runs it, shows no right number, deals other numbers), then the right ones through the
// student's ways: digits typed, ↑ ↓, the − + buttons, the flag dragged, ← → between his handles; one launch at the end.
// The lock OPENS on a free exploration (`try`, one unknown per place — the lock's is THE EQUATION): three minutes of
// his choice (dragged, ↑ ↓, typed), each a row of his table; a minute run twice is refused.
import { warmupWalk } from '../lib/tunableWarmup.mjs';

const flat = (x) => String(x).replace(/[\s  ]/g, '');
const plain = (x) => String(x).replace(/[  ]/g, ' ');
const levelAt = ([a1, b1, a2, b2]) => {
  for (let t = 1; t <= 80; t += 1) if (a1 * t + b1 === a2 * t + b2) return t;
  return null;
};
const sackOf = ([a, b, c, d]) => {
  for (let x = 1; x <= 99; x += 1) if (a * x + b === c * x + d) return x;
  return null;
};
const settled = (H) => H.until(() => window.__tunable.state().scene?.settled);

/** Moves the handle in focus to `name` with ← →. */
async function focus(H, name) {
  for (let g = 0; g < 6; g += 1) {
    const s = await H.scene();
    if (s.handle === name) return;
    await H.press('ArrowRight');
  }
}
/** Sets a handle to `v` from `now`: 'type' digits (a size), 'keys' ↑ ↓, or the − + buttons under `sel`. */
async function setTo(H, name, v, now, how, sel) {
  if (v === now) return;
  if (how === 'buttons') {
    const label = v > now ? 'plus' : 'moins';
    for (let n = 0; n < Math.abs(v - now); n += 1) await H.click(`${sel} button[aria-label="${label}"]`);
    return;
  }
  await focus(H, name);
  if (how === 'type' && v >= 0 && now >= 0) await H.typeNumber(v);
  else await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
}

// ───────────────────────── the lock ─────────────────────────
/** The two basins as the keeper SAYS them: « 5 dm au départ, puis 2 dm de plus chaque minute » → [2, 5]. */
async function basinsSaid(H) {
  const said = plain(await H.page.locator('[data-lk-ask]').innerText());
  const one = (part) => {
    const start = /vide au départ/.test(part) ? 0 : Number(part.match(/(\d+)\s*dm au départ/)[1]);
    const move = part.match(/(\d+)\s*dm de (plus|moins)/);
    return [move[2] === 'plus' ? Number(move[1]) : -Number(move[1]), start];
  };
  const [left, right] = said.split('À droite');
  return [...one(left), ...one(right)];
}
/** The two plates as they are WRITTEN on the lock (« 3x + 2 », « x + 10 ») → [3, 2, 1, 10]. */
async function platesRead(H) {
  const one = async (id) => {
    const tex = flat(
      await H.page.locator(`[data-lk-plate="${id}"] annotation[encoding="application/x-tex"]`).first().textContent(),
    ).replace('\\displaystyle', '');
    const m = tex.match(/^(-?)(\d*)x(?:([+-])(\d+))?$/);
    if (!m) return [0, Number(tex)];
    const a = (m[1] ? -1 : 1) * (m[2] ? Number(m[2]) : 1);
    return [a, m[3] ? (m[3] === '-' ? -1 : 1) * Number(m[4]) : 0];
  };
  return [...(await one('left')), ...(await one('right'))];
}
async function setFlag(H, T, how) {
  const s = await H.scene();
  if (how === 'type') await H.typeNumber(T);
  else if (how === 'buttons') {
    const label = T > s.flag ? 'plus tard' : 'plus tôt';
    for (let n = 0; n < Math.abs(T - s.flag); n += 1) await H.click(`.lk-mine-flag button[aria-label="${label}"]`);
  } else if (how === 'drag') {
    const cv = await H.page.locator('.lk-canvas').boundingBox();
    const k = cv.height / 478;
    // the clock line runs from 150 to W − 262 (W: the canvas's width in its own units)
    const x = cv.x + (150 + (T / s.span) * (cv.width / k - 412)) * k;
    const box = await H.page.locator('[data-lk-flag] rect').first().boundingBox();
    await H.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await H.page.mouse.down();
    await H.page.mouse.move(x, box.y + box.height / 2, { steps: 8 });
    await H.page.mouse.up();
    await H.page.waitForTimeout(200);
  } else await H.press(T > s.flag ? 'ArrowUp' : 'ArrowDown', Math.abs(T - s.flag));
  H.w.check((await H.scene()).flag === T, `écluse: his flag on minute ${T} (${how})`);
}
async function writePlates(H, said, hows) {
  const names = ['a1', 'b1', 'a2', 'b2'];
  for (const [i, name] of names.entries()) {
    const now = (await H.scene()).his[i];
    await setTo(H, name, said[i], now, hows[i % hows.length], `[data-lk-num="${name}"]`);
  }
  H.w.check(
    JSON.stringify((await H.scene()).his) === JSON.stringify(said),
    `écluse: his plates say ${JSON.stringify(said)}`,
  );
}
async function ecluse(H) {
  const zero = await H.page.evaluate(() => {
    const z = document.querySelector('.lk-root [data-tw-zero="post"]')?.getBoundingClientRect();
    const b = document.querySelector('.lk-root .tw-barge')?.getBoundingClientRect();
    return z && b ? { on: z.left > b.left && z.right < b.right && z.bottom <= b.bottom } : null;
  });
  H.w.check(Boolean(zero?.on), 'écluse: Zéro stands on his barge, in the lock');
  H.w.check(
    Boolean(await H.page.$('.lk-root [data-tw-zero="post"][data-tw-mount="foot"]')),
    'écluse: on the barge he is on foot — no scooter on a boat',
  );
  // —— the plates are written: he EXPLORES, free — three minutes of his own, his table keeps the levels ——
  await settled(H);
  const s0 = await H.scene();
  H.w.check(s0.kind === 'try' && s0.miss === 0, 'écluse: the place opens on a free exploration (nothing asked)');
  const nums = await platesRead(H);
  H.w.check(JSON.stringify(nums) === JSON.stringify(s0.nums), `écluse: the plates are written (${nums})`);
  H.w.check(
    /essais/.test(plain(await H.page.locator('[data-lk-table]').innerText())),
    'écluse: his table waits, empty, on the quay',
  );
  const T0 = levelAt(nums);
  const level = (T) => [nums[0] * T + nums[1], nums[2] * T + nums[3]];
  const before = await H.state();
  H.w.check(
    s0.flag !== T0 && !flat(before.formula).includes(`x=${T0}`) && !flat(before.say).includes(`$${T0}$`),
    `écluse: before any launch, nothing shows the minute of the meeting (${T0})`,
  );
  const others = [T0 + 2, 1, T0 + 3, 2, 6, 7].filter((t) => t !== T0 && t <= s0.span);
  /** One exploration: his flag on T (by `how`), launched; the hold shows HIS two levels, a row is written. */
  const explore = async (T, how, n, shots = false) => {
    await setFlag(H, T, how);
    await H.press('Enter');
    await H.until(() => window.__tunable.state().scene?.hold != null);
    const held = await H.scene();
    const [l, r] = level(T);
    H.w.check(held.hold.T === T && held.hold.same === (l === r), `écluse: time holds at HIS minute ${T}`);
    H.w.check(
      held.rows.length === n && held.rows.some((row) => row.T === T && row.left === l && row.right === r),
      `écluse: his table writes minute ${T}: ${l} and ${r} dm`,
    );
    H.w.check(held.miss === 0, 'écluse: an exploration is never a miss');
    if (shots) {
      await H.shot('écluse — he explores: his minute, the two levels, his table', { now: true });
      await H.theme();
      await H.shot('écluse — he explores (dark)', { now: true });
      await H.theme();
    }
    if (l !== r) {
      H.w.check(
        !flat((await H.state()).say).includes(`$${T0}$`),
        'écluse: Zéro says the two levels of HIS minute, never the meeting minute',
      );
      H.w.check(
        Boolean(await H.page.$('[data-lk-gap]')),
        'écluse: the gap between the two levels is drawn on the gate',
      );
    }
    await H.idle();
    await settled(H);
  };
  // 1: the flag DRAGGED by hand
  await setFlag(H, others[0], 'drag');
  await H.shot('écluse — his flag planted, before the launch');
  await explore(others[0], 'drag', 1, true);
  // 2: by keys ↑ ↓
  await explore(others[1], 'keys', 2);
  // the same minute again: refused, nothing written, nothing spent
  const cells = (await H.state()).battery?.cells;
  await H.press('Enter');
  await H.until(() => /déjà lancé/.test(window.__tunable.state().say ?? ''));
  const again = await H.scene();
  H.w.check(
    again.rows.length === 2 && again.kind === 'try' && !again.running && (await H.state()).battery?.cells === cells,
    'écluse: a minute already run is not run again — no row, no launch spent',
  );
  // 3: by keys, the digits typed — on the meeting: the gate opens, a moment he was not asked for
  await setFlag(H, T0, 'type');
  await H.press('Enter');
  await H.until(() => window.__tunable.state().scene?.open > 0.9);
  H.w.check((await H.scene()).rows.length === 3, 'écluse: his third minute is the third row');
  await H.shot('écluse — his minute was the meeting: the gate opens, the barge sails', { now: true });
  await H.idle();
  // —— the plates are HIS: a wrong plate first ——
  await H.until(() => window.__tunable.state().scene?.kind === 'write');
  await settled(H);
  const w0 = await H.scene();
  H.w.check(
    JSON.stringify(w0.his) === '[1,0,1,0]',
    'écluse: the plates do not carry the answer when he must write them',
  );
  const said1 = await basinsSaid(H);
  const off = [said1[0], said1[1] + 2, said1[2], said1[3]];
  await writePlates(H, off, ['keys', 'type']);
  await H.shot('écluse — he writes the plates from the keeper’s words');
  await H.theme();
  await H.shot('écluse — writing the plates (dark)');
  await H.theme();
  await H.press('Enter');
  await H.until(() => window.__tunable.state().scene?.hold != null);
  const part = (await H.scene()).hold.part;
  H.w.check(part?.side === 'left' && part.t === 0, 'écluse: his mark leaves the water at the start, on the left');
  H.w.check(
    Boolean(await H.page.$('[data-lk-mine="left"]')),
    'écluse: what his plate announces is drawn beside the water',
  );
  await H.shot('écluse — his plate beside the water', { now: true });
  await H.idle();
  await settled(H);
  for (let n = 0; n < 6; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'write' || s.once) break;
    await writePlates(H, await basinsSaid(H), n % 2 ? ['buttons', 'type'] : ['keys', 'type']);
    await H.pull();
    await settled(H);
  }
  // —— one launch ——
  await H.until(() => window.__tunable.state().scene?.once === true);
  await settled(H);
  H.w.check((await H.state()).battery?.cells === 1, 'écluse: ONE launch for the big lock');
  await writePlates(H, await basinsSaid(H), ['type']);
  await H.shot('écluse — the one-launch lock');
  await H.press('Enter');
}

// ───────────────────────── the balance ─────────────────────────
/** What is ON the pans, counted as a student counts: sacks and the kilograms written on the weight. */
const pansSeen = (H) =>
  H.page.evaluate(() =>
    ['left', 'right'].flatMap((id) => {
      const pan = document.querySelector(`[data-sc-pan="${id}"]`);
      return [pan.querySelectorAll('.sc-sack').length, Number(pan.querySelector('.sc-weight text')?.textContent ?? 0)];
    }),
  );
async function setHis(H, want, hows) {
  for (const [i, [name, v]] of Object.entries(want).entries()) {
    const now = (await H.scene()).his[name];
    await setTo(H, name, v, now, hows[i % hows.length], `[data-sc-num="${name}"]`);
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `balance: his handles ${JSON.stringify(want)}`,
  );
}
const tipped = (H) =>
  H.until(() => {
    const sc = window.__tunable.state().scene;
    return sc?.weigh != null && Math.abs(sc.lean) > 0.9;
  });
async function marche(H) {
  const post = await H.page.evaluate(() => {
    const z = document.querySelector('.sc-root [data-tw-zero="post"]')?.getBoundingClientRect();
    return z ? Math.round(z.width) : 0;
  });
  H.w.check(post > 20, 'marché: Zéro has landed — he stands at the stall');
  H.w.check(
    Boolean(await H.page.$('.sc-root [data-tw-zero="post"][data-tw-mount="foot"]')),
    'marché: he walked there — on foot, no scooter',
  );
  H.w.check(!(await H.page.$('.sc-root .tw-barge')), 'marché: no barge at the market');
  // —— the seller takes things off the left pan: a WRONG gesture first ——
  const taken = async () => {
    const said = plain(await H.page.locator('[data-sc-ask]').innerText());
    return { sacs: Number(said.match(/(\d+) sacs?/)?.[1] ?? 0), kg: Number(said.match(/(\d+)\s*kg/)?.[1] ?? 0) };
  };
  const t0 = await taken();
  H.w.check(Boolean(await H.page.$('[data-sc-held]')), 'marché: the seller holds the beam before the launch');
  await setHis(H, { sacs: t0.sacs + 1, kg: t0.kg }, ['buttons']);
  await H.shot('marché — the seller has taken things off the left pan');
  const n0 = (await H.scene()).nums;
  await H.press('Enter');
  await tipped(H);
  H.w.check((await H.scene()).weigh.ok === false, 'marché: the pans did not lose the same weight — the balance tips');
  await H.shot('marché — the balance tips', { now: true });
  await H.idle();
  await settled(H);
  const a0 = await H.scene();
  H.w.check(a0.miss >= 1 && JSON.stringify(a0.nums) !== JSON.stringify(n0), 'marché: a miss, OTHER sacks are dealt');
  for (let n = 0; n < 6; n += 1) {
    if ((await H.scene()).kind !== 'even') break;
    await setHis(H, await taken(), n % 2 ? ['keys'] : ['buttons']);
    await H.pull();
    await settled(H);
  }
  // —— the weight of a sack: a wrong weight first ——
  await H.until(() => window.__tunable.state().scene?.kind === 'solve');
  await settled(H);
  const p0 = await pansSeen(H);
  const x0 = sackOf(p0);
  H.w.check(
    JSON.stringify(p0) === JSON.stringify((await H.scene()).nums),
    `marché: the pans show the equation (${p0})`,
  );
  await setHis(H, { sacs: Math.min(p0[0], p0[2]), kg: Math.min(p0[1], p0[3]), x: x0 + 2 }, ['buttons', 'keys', 'type']);
  const f = flat((await H.state()).formula);
  H.w.check(
    f.includes(`${p0[0] - p0[2] === 1 ? '' : p0[0] - p0[2]}x=${p0[3] - p0[1]}`),
    `marché: the formula line shows the equation that remains (${f})`,
  );
  const seen = await pansSeen(H);
  H.w.check(seen[2] === 0 && seen[1] === 0, 'marché: what he takes leaves BOTH pans, in the same frame');
  await H.shot('marché — the same taken off both pans');
  await H.theme();
  await H.shot('marché — the same taken off both pans (dark)');
  await H.theme();
  await H.press('Enter');
  await tipped(H);
  const said = flat((await H.state()).say);
  H.w.check(!said.includes(`$${x0}$`), 'marché: Zéro says HIS kilograms, never the weight of the sack');
  await H.shot('marché — one sack against his kilograms: it tips', { now: true });
  await H.idle();
  await settled(H);
  for (let n = 0; n < 6; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'solve' || s.once) break;
    const p = await pansSeen(H);
    await setHis(H, { sacs: Math.min(p[0], p[2]), kg: Math.min(p[1], p[3]), x: sackOf(p) }, [
      'keys',
      'buttons',
      'type',
    ]);
    if (n === 0) {
      await H.press('Enter');
      await H.until(() => window.__tunable.state().scene?.weigh?.ok === true);
      await H.page.waitForTimeout(1500);
      await H.shot('marché — one sack against his kilograms: level', { now: true });
      await H.idle();
    } else await H.pull();
    await settled(H);
  }
  await H.until(() => window.__tunable.state().scene?.once === true);
  await settled(H);
  H.w.check((await H.state()).battery?.cells === 1, 'marché: ONE weighing for the heavy sacks');
  const big = await pansSeen(H);
  await setHis(H, { x: sackOf(big) }, ['type']);
  await H.shot('marché — the one-launch sacks');
  await H.press('Enter');
}

async function controle(H) {
  const claim = async () => Number(plain(await H.page.locator('[data-sc-ask]').innerText()).match(/(\d+)\s*kg/)[1]);
  const sides = async () => {
    const [a, b, c, d] = await pansSeen(H);
    const n = await claim();
    return { left: a * n + b, right: c * n + d };
  };
  // a WRONG total first: the left pan, one kilogram too many
  const first = await sides();
  const n0 = (await H.scene()).nums;
  await setHis(H, { left: first.left + 1, right: first.right }, ['type']);
  await H.shot('contrôle — he announces what each pan carries');
  await H.press('Enter');
  await H.until(() => window.__tunable.state().scene?.weigh != null);
  await H.page.waitForTimeout(1600);
  H.w.check((await H.scene()).weigh.ok === false, 'contrôle: his kilograms are not what the pan carries');
  H.w.check((await H.page.locator('[data-sc-read]').count()) === 2, 'contrôle: each pan shows its kilograms');
  await H.shot('contrôle — the pans show their kilograms', { now: true });
  await H.idle();
  await settled(H);
  const a0 = await H.scene();
  H.w.check(a0.miss >= 1 && JSON.stringify(a0.nums) !== JSON.stringify(n0), 'contrôle: a miss, ANOTHER customer');
  for (let n = 0; n < 6; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'check' || s.once) break;
    await setHis(H, await sides(), n % 2 ? ['keys', 'type'] : ['type']);
    await H.pull();
    await settled(H);
  }
  await H.until(() => window.__tunable.state().scene?.once === true);
  await settled(H);
  H.w.check((await H.state()).battery?.cells === 1, 'contrôle: ONE weighing for the heavy sacks');
  await setHis(H, await sides(), ['type']);
  await H.shot('contrôle — the one-launch control');
  await H.press('Enter');
}

export default {
  keptWorld: { word: 'ile', id: 'riddle-isle' },
  places: {
    echauffement: warmupWalk({ link: /^\/courses\/college\/3e\/nombres_calculs\//, questions: 6 }),
    ecluse,
    marche,
    controle,
  },
};
