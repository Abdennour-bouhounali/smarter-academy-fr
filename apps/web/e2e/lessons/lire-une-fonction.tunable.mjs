// The places of `lire-une-fonction` in « Le monde réglable », played BY HAND by `e2e/tunable-world.mjs`: FOUR places,
// four unknowns, four scene kinds (`ride`, `stakes`, `level`, `units` — GAME_WORLD.md « Lesson B »). The walk reads
// every value itself from the situations written again here (Hugo's speed minute by minute, the mountain path
// 10x(10 − x), the day in May at Lyon) — never from the lesson's answers; in each place a WRONG try comes first, then
// the right ones, by the hand (the mark on the pole, a stake carried into the meadow, the rope's ring, a pennant hung
// and slid, a unit tag or a number carried to its slot) AND by the keys (digits, the arrows, ⌫).
import { warmupWalk } from '../lib/tunableWarmup.mjs';

const SPEED = [0, 14, 18, 20, 16, 12, 22, 25, 18, 10, 0];
const MAY = { 6: 9, 8: 11, 10: 15, 12: 19, 14: 22, 16: 23, 18: 20, 20: 16, 22: 13 };
const hike = (x) => 10 * x * (10 - x);
const hikeAnts = (y) => [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((x) => hike(x) === y);

/** A point of the scene (its own coordinates, `state().view`: the camera of the moment) on the page. */
async function at(H, sx, sy) {
  const r = await H.page.locator('.rd-root').boundingBox();
  const { view } = await H.scene();
  const k = r.width / view.w;
  return { x: r.x + sx * k, y: r.y + sy * k };
}
const pyOf = (s, v) =>
  s.view.yBase - ((v - s.rulers.ylo) / (s.rulers.yhi - s.rulers.ylo)) * (s.view.yBase - s.view.yTop);

/** His mark set to y: 'drag' (the mark dragged on the ruler, then ↑ ↓ to finish), 'buttons', 'keys' (⇧ for five), 'type'. */
async function setMark(H, y, how) {
  let s = await H.scene();
  if (how === 'drag') {
    const a = await at(H, s.view.pole, pyOf(s, s.mark));
    const b = await at(H, s.view.pole, pyOf(s, y));
    await H.page.mouse.move(a.x, a.y);
    await H.page.mouse.down();
    await H.page.mouse.move(a.x, (a.y + b.y) / 2, { steps: 5 });
    await H.page.mouse.move(b.x, b.y, { steps: 5 });
    await H.page.mouse.up();
    await H.page.waitForTimeout(200);
    s = await H.scene();
    H.w.check(Math.abs(s.mark - y) <= s.rulers.ystep, `the mark dragged on the pole to ${s.mark} (aiming at ${y})`);
    how = 'keys';
  }
  if (how === 'type') return H.typeNumber(y);
  let d = Math.round((y - s.mark) / s.rulers.ystep); // in marks of the pole
  if (how === 'buttons') {
    while (Math.abs(d) >= 5) {
      await H.click(`[data-rd-btn="${d > 0 ? '+5' : '-5'}"]`);
      d += d > 0 ? -5 : 5;
    }
    while (d !== 0) {
      await H.click(`[data-rd-btn="${d > 0 ? '+1' : '-1'}"]`);
      d += d > 0 ? -1 : 1;
    }
    return undefined;
  }
  while (Math.abs(d) >= 5) {
    await H.press(d > 0 ? 'Shift+ArrowUp' : 'Shift+ArrowDown');
    d += d > 0 ? -5 : 5;
  }
  if (d) await H.press(d > 0 ? 'ArrowUp' : 'ArrowDown', Math.abs(d));
  return undefined;
}

/** A launch whose announcement is WRONG: nothing shows the truth before, the ghost and Zéro part after. */
async function wrongLaunch(H, label, truth) {
  const before = await H.state();
  if (truth != null)
    H.w.check(
      !before.formula.includes(`= ${truth}$`) && !(await H.page.locator('.rd-root').innerText()).includes(`${truth} `),
      `${label}: before the launch, nothing shows the value the world will give (${truth})`,
    );
  await H.shot(`${label} — his announcement, before the launch`);
  await H.press('Enter');
  await H.page.waitForTimeout(900);
  await H.shot(`${label} — Zéro on his way`, { now: true });
  H.w.check((await H.scene()).cam.z > 0.3, `${label}: the camera dives in and follows Zéro`);
  await H.until(() => window.__tunable.state().scene?.results != null, null, 20000);
  await H.page.waitForTimeout(300);
  await H.shot(`${label} — the ghost beside Zéro`, { now: true });
  await H.idle();
  const after = await H.scene();
  H.w.check(after.miss >= 1, `${label}: a miss, and a NEW ask is dealt (${JSON.stringify(after.item)})`);
}

/** A point of a field scene (`stakes`, `level`, `units`: the scene's own 1080 × 478) on the page. */
async function onField(H, sx, sy) {
  const r = await H.page.locator('.fl-inner').first().boundingBox();
  const k = r.width / 1080;
  return { x: r.x + sx * k, y: r.y + sy * k };
}
const FIELD = { GROUND: 396, TOP: 146, X0: 200, XW: 640 };
const PX = (x) => FIELD.X0 + (x / 8) * FIELD.XW; // the path: 0 to 8 km
const PY = (y) => FIELD.GROUND - (y / 300) * (FIELD.GROUND - FIELD.TOP); // 0 to 300 m
const centre = async (H, sel) => {
  const b = await H.page.locator(sel).first().boundingBox();
  return b ? { x: b.x + b.width / 2, y: b.y + b.height / 2 } : null;
};
/** The mouse carries a thing from a to b; half-way, what he holds must be drawn under the pointer. */
async function carry(H, a, b, label) {
  const { page, w } = H;
  if (!w.check(Boolean(a && b), `${label}: the thing and its target are on screen`)) return;
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  await page.mouse.move(mid.x, mid.y, { steps: 6 });
  const held = await page.evaluate(() => {
    const g = document.querySelector('[data-fl-held]');
    if (!g) return null;
    const r = g.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  w.check(Boolean(held), `${label}: what he holds is drawn in his hand (${JSON.stringify(held)})`);
  await page.mouse.move(b.x, b.y, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(300);
}

// —— « Le sentier »: the rope and its pennants ——
async function setRope(H, y, how) {
  const { page, w } = H;
  if (how === 'drag') {
    const a = await centre(H, '[data-lv-ring]');
    const b = await onField(H, 150, PY(y));
    await carry(H, a, { x: a.x, y: b.y }, 'the rope’s ring');
  } else if (how === 'type') {
    for (let g = 0; g < 8 && (await H.scene()).handle !== 'rope'; g += 1) await H.press('ArrowLeft');
    await H.typeNumber(y);
  } else if (how === 'buttons') {
    for (let g = 0; g < 40 && (await H.scene()).rope !== y; g += 1)
      await H.click(`[data-lv-btn="${y > (await H.scene()).rope ? 'rope+' : 'rope-'}"]`);
  } else {
    for (let g = 0; g < 8 && (await H.scene()).handle !== 'rope'; g += 1) await H.press('ArrowLeft');
    for (let g = 0; g < 40; g += 1) {
      const d = Math.round((y - (await H.scene()).rope) / 10);
      if (!d) break;
      if (Math.abs(d) >= 5) await H.press(d > 0 ? 'Shift+ArrowUp' : 'Shift+ArrowDown');
      else await H.press(d > 0 ? 'ArrowUp' : 'ArrowDown');
    }
  }
  w.check((await H.scene()).rope === y, `sentier: the rope stretched at ${y} m (${how})`);
  await page.waitForTimeout(100);
}
async function setPegs(H, xs, how) {
  const { page, w } = H;
  for (const x of xs) {
    if (how === 'mouse') {
      const s = await H.scene();
      const p = await onField(H, PX(x), PY(s.rope));
      await page.mouse.click(p.x, p.y);
      await page.waitForTimeout(250);
    } else {
      if (how === 'keys') {
        for (let g = 0; g < 8 && (await H.scene()).handle !== 'add'; g += 1) await H.press('ArrowRight');
        await H.press('ArrowUp');
      } else await H.click('[data-lv-btn="add"]');
      for (let g = 0; g < 40; g += 1) {
        const at = (await H.scene()).handle;
        if (typeof at !== 'number' || at === x) break;
        if (how === 'keys') await H.press(x > at ? 'ArrowUp' : 'ArrowDown');
        else await H.click(`[data-lv-btn="${x > at ? 'peg+' : 'peg-'}"]`);
      }
    }
    w.check((await H.scene()).pegs.includes(x), `sentier: a pennant hung at ${x} km (${how})`);
  }
}
const ON_PATH = Array.from({ length: 17 }, (_, i) => i / 2);
const pathAnts = (y) => ON_PATH.filter((x) => hike(x) === y);

// —— « Le thermographe »: the hours whose temperature is y ——
const mayAnts = (y) =>
  Object.keys(MAY)
    .map(Number)
    .filter((x) => MAY[x] === y);
async function tell(H, n, unit, how) {
  await H.typeNumber(n);
  if (how === 'keys') {
    const { order } = await H.scene();
    await H.press(order[0] === unit ? 'ArrowLeft' : 'ArrowRight');
  } else await H.click(`[data-un-unit="${unit}"]`);
  const s = await H.scene();
  H.w.check(s.his === n && s.unit === unit, `thermographe: ${n} typed, its unit chosen (${how})`);
}

export default {
  keptWorld: {
    word: 'galerie',
    id: 'number-gallery',
    // a gallery already played (its first step, two stars): the road must leave it exactly so (one save slot per world)
    seed: {
      v: 1,
      stage: 1,
      keys: [],
      keysEver: [],
      finished: false,
      yard: { stars: { warm: 2 }, gems: {}, best: {}, wallet: 3, slips: [] },
      at: 1764000000000,
    },
    stars: { warm: 2 },
  },
  // « Ton exemple » of each lesson window: his LAST launch in the place (the one-launch ask, the table's last reading)
  examples: {
    velo: /v\((1|4|6)\) = (14|16|22)/,
    poteaux: /h\((6|3|7)\) = 10 \\times (6|3|7)/,
    sentier: /\b(210|160)\b/,
    jour: /t\((16|22)\) = (23|13)/,
  },
  places: {
    // the prerequisite test: a wrong lane first, then the report and its link to the lesson to revise
    echauffement: warmupWalk({ link: /^\/courses\/college\/(3e|5e)\/[a-z_]+\/[a-z0-9-]+$/ }),

    async velo(H) {
      let s = await H.scene();
      H.w.check(s.kind === 'image' && !s.once, 'velo: someone asks a speed; his mark is on the ruler');
      // a WRONG mark first, dragged with the mouse
      await setMark(H, SPEED[s.item] + 3, 'drag');
      await wrongLaunch(H, 'velo', SPEED[s.item]);
      const ways = ['buttons', 'keys', 'type'];
      const asks = [];
      for (let n = 0; n < 8; n += 1) {
        s = await H.scene();
        if (s.once || s.done) break;
        asks.push((await H.page.locator('[data-rd-ask]').innerText()).replace(/\s+/g, ' '));
        if (s.goal === 1 && asks.filter((a) => /image|\(/.test(a)).length === 1)
          await H.shot('velo — the same reading, asked with the word « image »');
        await setMark(H, SPEED[s.item], ways[n % 3]);
        H.w.check((await H.scene()).mark === SPEED[s.item], `velo: the mark on ${SPEED[s.item]} (${ways[n % 3]})`);
        await H.pull();
      }
      await H.until(() => window.__tunable.state().scene?.once);
      s = await H.scene();
      H.w.check(
        asks.some((a) => /image de/.test(a)),
        `velo: an ask is made with the word « image » (${asks.at(-2)})`,
      );
      H.w.check((await H.state()).battery?.cells === 1, 'velo: ONE launch for this ask');
      await H.shot('velo — the one-launch ask');
      await setMark(H, SPEED[s.item], 'type');
      await H.press('Enter');
    },

    async poteaux(H) {
      const { page, w } = H;
      let s = await H.scene();
      w.check(
        s.kind === 'fill' && Object.values(s.cols).filter((v) => v == null).length === 8,
        'poteaux: one column is known, eight are empty',
      );
      w.check((await page.locator('[data-st-stake]').count()) === 1, 'poteaux: one stake stands, no curve is drawn');
      // —— the table: a column TYPED. A wrong number first ——
      const x0 = s.x;
      await H.typeNumber(hike(x0) + 10);
      const before = await H.state();
      w.check(
        before.formula.includes('\\overset{?}{=}') &&
          before.formula.includes('\\times') &&
          !before.say.includes(`$${hike(x0)}$`),
        'poteaux: the formula line shows the calculation, never its value',
      );
      w.check(
        /tape le nombre/.test(await page.locator('.st-hint').innerText()),
        'poteaux: the column says « ⌨ tape le nombre »',
      );
      await H.shot('poteaux — a number typed in the column, before the launch');
      await H.pull();
      s = await H.scene();
      const said = (await H.state()).say;
      w.check(s.miss === 1 && s.cols[x0] == null, 'poteaux: another number — a miss, the column stays empty');
      w.check(
        !said.includes(`$${hike(x0)}$`),
        `poteaux: the world says what HIS number gave, never the image (« ${said} »)`,
      );
      await H.shot('poteaux — after a wrong number');
      for (let n = 0; n < 5; n += 1) {
        s = await H.scene();
        if (s.kind !== 'fill') break;
        if (n % 2) {
          // ↑ ↓: one mark of the pole a press, five with ⇧
          for (let g = 0; g < 30; g += 1) {
            const cur = await H.scene();
            const d = Math.round((hike(s.x) - (cur.fresh ? 0 : cur.his)) / 10);
            if (!d) break;
            if (Math.abs(d) >= 5) await H.press(d > 0 ? 'Shift+ArrowUp' : 'Shift+ArrowDown');
            else await H.press(d > 0 ? 'ArrowUp' : 'ArrowDown');
          }
        } else await H.typeNumber(hike(s.x));
        w.check(
          (await H.scene()).his === hike(s.x),
          `poteaux: ${hike(s.x)} in the column of ${s.x} (${n % 2 ? '↑ ↓' : 'typed'})`,
        );
        await H.pull();
      }
      // —— each column he filled is a stake he CARRIES to its point. A wrong place first ——
      await H.until(() => window.__tunable.state().scene?.kind === 'plant');
      s = await H.scene();
      w.check((await page.locator('[data-st-chip]').count()) === 1, 'poteaux: the stake of his column lies under it');
      await H.shot('poteaux — a stake to carry into the meadow');
      const wrongAt = { x: s.x + 1, y: hike(s.x) };
      await carry(
        H,
        await centre(H, '[data-st-chip]'),
        await onField(H, PX(wrongAt.x), PY(wrongAt.y)),
        'poteaux: the stake',
      );
      s = await H.scene();
      w.check(
        s.stake && s.stake.x === wrongAt.x && s.stake.y === wrongAt.y,
        `poteaux: the stake stands where HE let it go (${JSON.stringify(s.stake)})`,
      );
      await H.shot('poteaux — his stake, beside its point, before the launch');
      await H.pull();
      s = await H.scene();
      const plantSay = (await H.state()).say;
      w.check(s.miss === 2 && !s.planted[s.x], 'poteaux: a stake beside its point — a miss, it is not planted');
      w.check(s.stake != null, 'poteaux: his stake stays where he put it (never moved to the right place)');
      await H.shot('poteaux — after a stake beside its point');
      console.log(`poteaux, the world on a stake beside its point: « ${plantSay} »`);
      // the same stake taken again in the meadow, and carried to its point
      await carry(
        H,
        await centre(H, '[data-st-mine] circle'),
        await onField(H, PX(s.x), PY(hike(s.x))),
        'poteaux: his stake, taken again',
      );
      s = await H.scene();
      w.check(s.stake?.x === s.x && s.stake?.y === hike(s.x), 'poteaux: his stake carried to its point with the mouse');
      await H.pull();
      // the next one with the four arrows, the last with the mouse
      for (let n = 0; n < 4; n += 1) {
        s = await H.scene();
        if (s.kind !== 'plant') break;
        if (n === 0) {
          await H.press('ArrowRight', s.x);
          for (let g = 0; g < 30; g += 1) {
            const d = Math.round((hike(s.x) - ((await H.scene()).stake?.y ?? 0)) / 10);
            if (!d) break;
            if (Math.abs(d) >= 5) await H.press(d > 0 ? 'Shift+ArrowUp' : 'Shift+ArrowDown');
            else await H.press(d > 0 ? 'ArrowUp' : 'ArrowDown');
          }
          await H.shot('poteaux — a stake walked with the arrows');
        } else
          await carry(
            H,
            await centre(H, '[data-st-chip]'),
            await onField(H, PX(s.x), PY(hike(s.x))),
            'poteaux: a stake',
          );
        const st = (await H.scene()).stake;
        w.check(
          st?.x === s.x && st?.y === hike(s.x),
          `poteaux: the stake of ${s.x} at (${s.x} ; ${hike(s.x)}) (${n ? 'mouse' : 'arrows'})`,
        );
        await H.pull();
      }
      // —— ONE launch: a column computed ——
      await H.until(() => window.__tunable.state().scene?.once);
      s = await H.scene();
      w.check((await H.state()).battery?.cells === 1, 'poteaux: ONE launch for this column');
      await H.shot('poteaux — the one-launch column');
      await H.typeNumber(hike(s.x));
      await H.press('Enter');
      // the key won: the world writes the rest of the table and plants its stakes; then the table is READ
      await H.until(() => window.__tunable.state().scene?.kind === 'read', null, 40000);
      await H.idle();
      s = await H.scene();
      w.check(Object.values(s.planted).every(Boolean), 'poteaux: the world finished the table, nine stakes stand');
      await H.shot('poteaux — the whole table: point at the column that answers');
      // a wrong column first (a tap on the board), then a stake tapped in the meadow, then ← →
      const other = s.x === 2 ? 4 : 2;
      await H.click(`[data-st-cell="${other}"]`);
      w.check((await H.scene()).pick === other, 'poteaux: a column of the board tapped is the one he shows');
      await H.pull();
      w.check((await H.scene()).miss === 3, 'poteaux: another column — a miss, another reading');
      for (let n = 0; n < 4; n += 1) {
        s = await H.scene();
        if (s.kind !== 'read' || s.done) break;
        if (n % 2 === 0) {
          const c = await centre(H, `[data-st-stake="${s.x}"] circle`);
          await page.mouse.click(c.x, c.y);
          await page.waitForTimeout(200);
        } else
          for (let g = 0; g < 12 && (await H.scene()).pick !== s.x; g += 1)
            await H.press((await H.scene()).pick == null || (await H.scene()).pick < s.x ? 'ArrowRight' : 'ArrowLeft');
        w.check(
          (await H.scene()).pick === s.x,
          `poteaux: the column of ${s.x} shown (${n % 2 ? '← →' : 'its stake tapped'})`,
        );
        if (n === 0) await H.shot('poteaux — the column he shows');
        await H.pull();
      }
    },

    async sentier(H) {
      const { page, w } = H;
      let s = await H.scene();
      w.check(
        s.ground === 'posts' && s.pegs.length === 0,
        'sentier: the table’s stakes, a rope, no pennant yet — how many is his to decide',
      );
      w.check((await page.locator('.lv-path').count()) === 0, 'sentier: no curve yet, only the stakes of the table');
      // —— a WRONG count first: the rope at the height asked (its ring dragged), ONE pennant of two ——
      const first = s.level;
      const ants = hikeAnts(first);
      await setRope(H, first, 'drag');
      await setPegs(H, [ants[0]], 'mouse');
      await H.shot('sentier — the rope and one pennant, before the launch');
      await H.press('Enter');
      await H.until(
        () => /fanion/.test(window.__tunable.state().say ?? '') && !/Je lis/.test(window.__tunable.state().say ?? ''),
        null,
        20000,
      );
      const say = (await H.state()).say;
      await H.shot('sentier — after one pennant of two: a count only', { now: true });
      await H.idle();
      s = await H.scene();
      w.check(s.miss === 1, 'sentier: one pennant of two — a miss, another height');
      w.check(
        ants.length < 2 || (/plus d’une fois/.test(say) && !ants.slice(1).some((x) => say.includes(`$${x}$`))),
        `sentier: the world says a count, never where (« ${say} »)`,
      );
      // the rope typed, the pennant by the keys
      await setRope(H, s.level, 'type');
      w.check(
        /tape la hauteur/.test(await page.locator('.lv-hint').innerText()),
        'sentier: the rope says « ⌨ tape la hauteur »',
      );
      await setPegs(H, hikeAnts(s.level), 'keys');
      await H.pull();
      // —— the path itself ——
      await H.until(() => window.__tunable.state().scene?.ground === 'path');
      await H.idle();
      s = await H.scene();
      w.check((await page.locator('.lv-path').count()) === 1, 'sentier: the stakes are joined — the path is drawn');
      await H.shot('sentier — the whole path');
      // a rope at ANOTHER height: the world reads his rope
      await setRope(H, s.level - 20, 'keys');
      await setPegs(H, [pathAnts(s.level)[0]], 'buttons');
      await H.press('Enter');
      await H.until(() => /Ta corde/.test(window.__tunable.state().say ?? ''), null, 20000);
      w.check(
        /pas la hauteur demandée/.test((await H.state()).say),
        'sentier: a rope at another height — the world says so',
      );
      await H.idle();
      w.check((await H.scene()).miss === 2, 'sentier: a miss, another height');
      // a pennant slid along the rope with the mouse, one carried away, one removed with ⌫ and with « retirer »
      s = await H.scene();
      let want = pathAnts(s.level);
      await setRope(H, s.level, 'buttons');
      await setPegs(H, [want[0] === 0.5 ? 1.5 : 0.5], 'mouse');
      const away = want[0] === 0.5 ? 1.5 : 0.5;
      await carry(
        H,
        await centre(H, `[data-lv-peg="${away}"] .lv-flag`),
        await onField(H, PX(want[0]) + 4, PY(s.level) + 8),
        'sentier: a pennant',
      );
      s = await H.scene();
      w.check(
        s.pegs.length === 1 && s.pegs[0] === want[0],
        `sentier: a pennant slid along the rope to ${want[0]} km (${s.pegs})`,
      );
      await setPegs(H, [7.5], 'mouse');
      const c = await centre(H, '[data-lv-peg="7.5"] .lv-flag');
      await carry(H, c, { x: c.x, y: c.y + 150 }, 'sentier: a pennant carried away');
      w.check(!(await H.scene()).pegs.includes(7.5), 'sentier: a pennant carried away from the rope is taken off');
      await setPegs(H, [7.5], 'mouse');
      await H.press('Backspace');
      w.check(!(await H.scene()).pegs.includes(7.5), 'sentier: ⌫ takes the chosen pennant off');
      await setPegs(H, [7.5], 'mouse');
      await H.click('[data-lv-btn="drop"]');
      w.check(!(await H.scene()).pegs.includes(7.5), 'sentier: « retirer » takes the chosen pennant off');
      await setPegs(H, want.slice(1), 'mouse');
      await H.shot('sentier — his rope and his pennants on the path');
      await H.theme();
      await H.shot('sentier — his rope and his pennants on the path (dark)');
      await H.theme();
      await H.pull();
      for (let n = 0; n < 4; n += 1) {
        s = await H.scene();
        if (s.once || s.kind !== 'find') break;
        await setRope(H, s.level, n % 2 ? 'drag' : 'type');
        await setPegs(H, pathAnts(s.level), n % 2 ? 'buttons' : 'keys');
        await H.pull();
      }
      await H.until(() => window.__tunable.state().scene?.once);
      s = await H.scene();
      w.check((await H.state()).battery?.cells === 1, 'sentier: ONE launch for this height');
      await H.shot('sentier — the one-launch height');
      await setRope(H, s.level, 'type');
      await setPegs(H, pathAnts(s.level), 'keys');
      await H.shot('sentier — the one launch, ready');
      await H.press('Enter');
    },

    async jour(H) {
      const { page, w } = H;
      let s = await H.scene();
      w.check(
        s.kind === 'tag' && s.holes.in == null && s.needle === s.x,
        'thermographe: the needle shows a point, its two numbers wait for their units',
      );
      // —— the two UNIT tags. Swapped first: the sentence HIS tags make is read by the needle ——
      await carry(
        H,
        await centre(H, '[data-un-chip="x"]'),
        await centre(H, '[data-un-slot="out"]'),
        'thermographe: the hour’s tag',
      );
      await carry(
        H,
        await centre(H, '[data-un-chip="y"]'),
        await centre(H, '[data-un-slot="in"]'),
        'thermographe: the degree’s tag',
      );
      s = await H.scene();
      w.check(s.holes.in === 'y' && s.holes.out === 'x', 'thermographe: his two tags lie where he let them go');
      const reads = (await page.locator('[data-un-says]').innerText()).replace(/\s+/g, ' ');
      w.check(
        reads.includes(String(MAY[s.x])) && /h/.test(reads),
        `thermographe: the card reads the sentence HIS tags make (« ${reads} »)`,
      );
      await H.shot('thermographe — the two tags swapped, before the launch');
      await H.pull();
      s = await H.scene();
      const saidTag = (await H.state()).say;
      w.check(
        s.miss === 1 && s.holes.in == null,
        'thermographe: a sentence the paper does not show — a miss, the tags come back',
      );
      console.log(`thermographe, the world on swapped tags: « ${saidTag} »`);
      await H.shot('thermographe — after the swapped tags');
      await carry(
        H,
        await centre(H, '[data-un-chip="x"]'),
        await centre(H, '[data-un-slot="in"]'),
        'thermographe: the hour’s tag',
      );
      await carry(
        H,
        await centre(H, '[data-un-chip="y"]'),
        await centre(H, '[data-un-slot="out"]'),
        'thermographe: the degree’s tag',
      );
      await H.pull();
      s = await H.scene();
      if (s.kind === 'tag') {
        await H.press('ArrowRight'); // ← → lay the two tags one way, then the other
        w.check((await H.scene()).holes.in === 'x', 'thermographe: → lays the two tags');
        await H.pull();
      }
      // —— a sentence SAID: its two numbers carried into « t(☐) = ☐ ». Swapped first, by the keys ——
      await H.until(() => window.__tunable.state().scene?.kind === 'write');
      await H.idle();
      s = await H.scene();
      await H.shot('thermographe — a sentence said, the line to write');
      await H.press('ArrowRight');
      await H.press('ArrowRight');
      w.check((await H.scene()).holes.in === 'y', 'thermographe: → → swaps the two numbers in the line');
      w.check(
        (await H.state()).formula.includes(`t(${MAY[s.x]}) = ${s.x}`),
        'thermographe: the formula line writes HIS line',
      );
      await H.pull();
      w.check((await H.scene()).miss === 2, 'thermographe: the two numbers swapped — a miss');
      for (let n = 0; n < 4; n += 1) {
        s = await H.scene();
        if (s.kind !== 'write') break;
        if (n === 0) {
          // the hour first laid in the wrong hole, then taken out of it and carried to the right one
          await carry(
            H,
            await centre(H, '[data-un-ask] [data-un-chip="x"]'),
            await centre(H, '[data-un-slot="out"]'),
            'thermographe: the hour',
          );
          await carry(
            H,
            await centre(H, '[data-un-slot="out"]'),
            await centre(H, '[data-un-slot="in"]'),
            'thermographe: the hour, taken out of a hole',
          );
          w.check(
            (await H.scene()).holes.in === 'x' && (await H.scene()).holes.out == null,
            'thermographe: a number moved from one hole to the other',
          );
          await carry(
            H,
            await centre(H, '[data-un-ask] [data-un-chip="y"]'),
            await centre(H, '[data-un-slot="out"]'),
            'thermographe: the temperature',
          );
          await H.shot('thermographe — his line, before the launch');
        } else await H.press('ArrowRight');
        const h = (await H.scene()).holes;
        w.check(h.in === 'x' && h.out === 'y', `thermographe: t(${s.x}) = ${MAY[s.x]} written (${n ? '→' : 'mouse'})`);
        await H.pull();
      }
      // —— a question: the number TYPED and its unit. The right number with the wrong unit first ——
      await H.until(() => window.__tunable.state().scene?.kind === 'tell');
      await H.idle();
      s = await H.scene();
      const ans = (it) => (it.x != null ? { n: MAY[it.x], unit: 'y' } : { n: mayAnts(it.y)[0], unit: 'x' });
      w.check(
        /tape le nombre/.test(await page.locator('.un-hint').innerText()),
        'thermographe: the card says « ⌨ tape le nombre »',
      );
      const a0 = ans(s.item);
      await tell(H, a0.n, a0.unit === 'x' ? 'y' : 'x', 'mouse');
      await H.shot('thermographe — the number with the other unit, before the launch');
      await H.pull();
      const saidUnit = (await H.state()).say;
      w.check((await H.scene()).miss === 3, 'thermographe: the right number with the wrong unit — a miss');
      w.check(/on te demande/.test(saidUnit), `thermographe: the world says which ruler is asked (« ${saidUnit} »)`);
      for (let n = 0; n < 5; n += 1) {
        s = await H.scene();
        if (s.once || s.kind !== 'tell') break;
        const a = ans(s.item);
        await tell(H, a.n, a.unit, n % 2 ? 'mouse' : 'keys');
        await H.pull();
      }
      await H.until(() => window.__tunable.state().scene?.once);
      s = await H.scene();
      w.check((await H.state()).battery?.cells === 1, 'thermographe: ONE launch for this question');
      const a = ans(s.item);
      await tell(H, a.n, a.unit, 'keys');
      await H.shot('thermographe — the one-launch reading');
      await H.theme();
      await H.shot('thermographe — the one-launch reading (dark)');
      await H.theme();
      await H.press('Enter');
    },
  },
};
