// The places of `equation-x-carre-egal-a` in « Le monde réglable » (kind `screen`, SQUARE screen), played BY HAND by
// `e2e/tunable-world.mjs`. The walk reads what a student reads — the area asked on the console, the wall's equation —
// and computes every answer itself (the settings whose square is the area, by trying each value of the remote); it
// never reads the lesson's answers. In each place a WRONG announcement first (the room plays it, gives no right
// number, deals another question), then the right ones through the student's ways; one launch at the end. At the wall
// he types the area of ONE photo ON a photo (tapped by hand, or by the keys); the room covers the wall with them.
import { flat, has, launch, rest, rowsSeen, setHis, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

/** The area asked, read on the console. */
const areaAsked = (H) => H.page.getAttribute('[data-sn-target]', 'data-sn-target').then(Number);
/** The settings of the remote whose square is `a`, found by trying each of them. */
const rootsOf = (a) => {
  const out = [];
  for (let x = -9; x <= 9; x += 1) if (x * x === a) out.push(x);
  return out;
};
const kindIs = (H, kind) => H.until((k) => window.__tunable.state().scene?.kind === k, kind);
const once = async (H) => {
  await H.until(() => window.__tunable.state().scene?.once === true);
  await settled(H);
};
const WAYS = ['type', 'keys', 'buttons'];

// ───────────────────────── the square screen ─────────────────────────
async function carre(H) {
  H.w.check(
    Boolean(await H.page.$('.sn-root [data-tw-zero="post"][data-tw-mount="foot"]')),
    'carré: Zéro is indoors — on foot, no scooter',
  );
  // —— a search: every setting that gives the area ——
  const a0 = await areaAsked(H);
  const [lo, hi] = rootsOf(a0);
  H.w.check(lo === -hi && hi > 0, `carré: two opposite settings give ${a0} m² (${lo}, ${hi})`);
  const plates = await H.page.evaluate(() =>
    [...document.querySelectorAll('[data-sn-plate]')].map((b) => b.dataset.snPlate),
  );
  H.w.check(plates.join('|') === 'x|x', 'carré: both motors read x — the photo is square');
  const x0 = (await H.scene()).his.x;
  H.w.check(x0 * x0 !== a0, 'carré: the remote does not start on a solution');
  await H.shot('carré — the area asked, before the first try');
  await launch(H);
  H.w.check((await rowsSeen(H)).includes(`${x0},${x0 * x0}`), 'carré: his try is a row of the table — x and the area');
  const off = flat((await H.state()).say);
  H.w.check(
    /etnon/.test(off) && !off.includes(`x=${hi}$`) && !off.includes(`x=${lo}$`),
    'carré: Zéro says HIS area, never a solution',
  );
  await rest(H);
  await setHis(H, { x: lo }, ['keys']);
  await launch(H);
  H.w.check((await has(H, `[data-sn-area="${a0}"]`)) === 1, 'carré: a NEGATIVE setting gives the area asked');
  H.w.check(
    (await has(H, `[data-sn-dims="${lo},${lo}"][data-sn-image="on"]`)) === 1,
    'carré: the photo is turned over, and still there',
  );
  H.w.check(
    (await H.page.getAttribute('[data-sn-found]', 'data-sn-found')) === String(lo),
    'carré: the setting found is kept',
  );
  await H.shot('carré — a negative setting, the same area', { now: true });
  await rest(H);
  await H.pull();
  await settled(H);
  H.w.check(/déjà trouvé/.test((await H.state()).say), 'carré: the same setting again is not the other one');
  await setHis(H, { x: hi }, ['buttons']);
  await H.pull();
  await settled(H);
  H.w.check((await H.scene()).miss === 0, 'carré: a search costs no miss');
  for (let n = 0; n < 4; n += 1) {
    if ((await H.scene()).kind !== 'zero') break;
    for (const [i, x] of rootsOf(await areaAsked(H))
      .reverse()
      .entries()) {
      await setHis(H, { x }, [i ? 'keys' : 'type']);
      await H.pull();
      await settled(H);
    }
  }
  // —— how many settings: a WRONG count first ——
  await kindIs(H, 'count');
  await settled(H);
  const a1 = await areaAsked(H);
  const n1 = rootsOf(a1).length;
  const before = (await H.scene()).nums;
  await setHis(H, { n: (n1 + 1) % 3 }, ['buttons']);
  await H.shot('carré — he announces how many settings');
  await launch(H);
  const miss = flat((await H.state()).say);
  H.w.check(
    (await H.scene()).run.ok === false && miss.includes(`n’estpas${(n1 + 1) % 3}`),
    'carré: his count is not the room’s',
  );
  H.w.check((await rowsSeen(H)).length === 0, 'carré: after a miss the table shows no setting');
  await rest(H);
  const s1 = await H.scene();
  H.w.check(s1.miss === 1 && JSON.stringify(s1.nums) !== JSON.stringify(before), 'carré: a miss, ANOTHER area');
  let shown = false;
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'count' || s.once) break;
    const a = await areaAsked(H);
    const count = rootsOf(a).length;
    await setHis(H, { n: count }, [WAYS[n % WAYS.length]]);
    if (a < 0 && !shown) {
      shown = true;
      await H.theme();
      await H.shot('carré — a negative area asked (dark)');
      await H.theme();
      await launch(H);
      H.w.check(
        (await H.scene()).run.ok === true && /jamais négatif/.test((await H.state()).say),
        'carré: no setting gives a negative area',
      );
      await H.shot('carré — no setting gives a negative area', { now: true });
      await rest(H);
    } else {
      await launch(H);
      H.w.check((await rowsSeen(H)).length === count, `carré: the room found ${count} setting(s) for ${a} m²`);
      await rest(H);
    }
  }
  H.w.check(shown, 'carré: a negative area was met');
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'carré: ONE launch for the key');
  await setHis(H, { n: rootsOf(await areaAsked(H)).length }, ['keys']);
  await H.shot('carré — the one-launch area');
  await H.press('Enter');
}

// ───────────────────────── two opposite settings ─────────────────────────
async function opposes(H) {
  // —— both solutions announced: the negative one forgotten first ——
  const a0 = await areaAsked(H);
  const [, r0] = rootsOf(a0);
  const before = (await H.scene()).nums;
  await setHis(H, { s1: r0, s2: r0 }, ['type']);
  await H.shot('opposés — the positive solution said twice');
  await launch(H);
  const off = flat((await H.state()).say);
  H.w.check(
    (await H.scene()).run.ok === false && /deuxréglagesdifférents/.test(off),
    'opposés: one solution said twice is not two',
  );
  H.w.check(!off.includes(`-${r0}`), 'opposés: the solution he forgot is not said');
  await rest(H);
  const s0 = await H.scene();
  H.w.check(s0.miss === 1 && JSON.stringify(s0.nums) !== JSON.stringify(before), 'opposés: a miss, ANOTHER equation');
  for (let n = 0; n < 6; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'solve' || s.once) break;
    const [u, v] = rootsOf(await areaAsked(H));
    await setHis(H, n % 2 ? { s1: v, s2: u } : { s1: u, s2: v }, n % 2 ? ['type', 'buttons'] : ['keys', 'type']);
    if (n === 0) {
      await launch(H);
      H.w.check(
        (await H.scene()).run.ok === true && (await rowsSeen(H)).length === 2,
        'opposés: both settings give the area',
      );
      await H.shot('opposés — two opposite settings, the same area', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— no perfect square: the positive solution framed, one step too high first ——
  await kindIs(H, 'frame');
  await settled(H);
  const a1 = await areaAsked(H);
  H.w.check(rootsOf(a1).length === 0, `opposés: no whole setting gives ${a1} m²`);
  const f0 = Math.floor(Math.sqrt(a1));
  const nums1 = (await H.scene()).nums;
  await setHis(H, { n: f0 + 1 }, ['buttons']);
  await launch(H);
  const high = flat((await H.state()).say);
  H.w.check(
    (await H.scene()).run.ok === false && /n’estpasentrelesdeux/.test(high),
    'opposés: his two settings do not frame the area',
  );
  H.w.check(
    (await rowsSeen(H)).join('|') === `${f0 + 1},${(f0 + 1) ** 2}|${f0 + 2},${(f0 + 2) ** 2}`,
    'opposés: the room played HIS two settings',
  );
  await rest(H);
  const s1 = await H.scene();
  H.w.check(s1.miss === 2 && JSON.stringify(s1.nums) !== JSON.stringify(nums1), 'opposés: a miss, ANOTHER area');
  for (let n = 0; n < 6; n += 1) {
    if ((await H.scene()).kind !== 'frame') break;
    const a = await areaAsked(H);
    await setHis(H, { n: Math.floor(Math.sqrt(a)) }, [WAYS[n % WAYS.length]]);
    if (n === 0) {
      await H.shot('opposés — the positive solution framed');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'opposés: the area is between his two squares');
      await H.shot('opposés — between two squares in a row', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'opposés: ONE launch for the key');
  const [u, v] = rootsOf(await areaAsked(H));
  await setHis(H, { s1: v, s2: u }, ['type', 'keys']);
  await H.shot('opposés — the one-launch equation');
  await H.press('Enter');
}

// ───────────────────────── the wall of photos ─────────────────────────
/** The wall as a student sees it: the photos counted, the strip's number, the area to cover — [k, b, c]. */
async function wallSeen(H) {
  const [k, b, c] = (await H.page.getAttribute('[data-sn-wall]', 'data-sn-wall')).split(',').map(Number);
  H.w.check((await has(H, '[data-sn-photo]')) === k, `mur: ${k} photo(s) on the wall`);
  H.w.check((await has(H, `[data-sn-strip="${b}"]`)) === (b ? 1 : 0), `mur: the strip of ${b} m² is on the wall`);
  return [k, b, c];
}
/** The area every photo of the wall shows. */
const photosShow = (H) =>
  H.page.evaluate(() => [...document.querySelectorAll('[data-sn-photo]')].map((p) => p.dataset.snShows));
/** His area of one photo, typed ON the wall: BY HAND (the photo `i` tapped, then the digits) or BY KEYS. */
async function typeArea(H, a, how, i = 0) {
  if (how === 'hand') {
    await H.click(`[data-sn-photo="${i}"]`);
    H.w.check((await H.scene()).photo === i, `mur: the tapped photo ${i} holds the field`);
    H.w.check(
      (await has(H, `[data-sn-photo="${i}"].is-focus [data-sn-num="a"].is-focus`)) === 1,
      'mur: the caret is on the tapped photo',
    );
    await H.typeNumber(a);
  } else {
    const now = (await H.scene()).his.a;
    if (now === null) await H.typeNumber(a);
    else await H.press(a > now ? 'ArrowUp' : 'ArrowDown', Math.abs(a - now));
  }
  const shown = await photosShow(H);
  H.w.check(
    (await H.scene()).his.a === a && shown.every((s) => s === String(a)),
    `mur: every photo of the wall shows HIS area ${a} (${shown})`,
  );
}
async function mur(H) {
  const intro = flat((await H.state()).say);
  H.w.check(!/puis\$x\$/.test(intro), 'mur: the wall asks x² only, never x');
  H.w.check((await H.scene()).handles.join() === 'a', 'mur: ONE handle, the area of a photo');
  H.w.check((await has(H, '[data-sn-num="s1"], [data-sn-num="s2"]')) === 0, 'mur: no setting to announce');
  H.w.check(
    /tapelenombre/.test(flat(await H.page.locator('[data-sn-bar]').innerText())),
    'mur: the bar says « ⌨ tape le nombre »',
  );
  // —— nothing typed: no launch, no cell ——
  const cells0 = (await H.state()).battery?.cells;
  H.w.check((await H.scene()).his.a === null, 'mur: the photos wait for his number');
  await H.press('Enter');
  await H.page.waitForTimeout(300);
  H.w.check(
    (await H.scene()).tries === 0 && (await H.state()).battery?.cells === cells0,
    'mur: with no number, nothing is launched and no cell is spent',
  );
  // —— a WRONG area first, by hand: the strip removed, not shared (or the strip kept) ——
  const [k0, b0, c0] = await wallSeen(H);
  const right0 = (c0 - b0) / k0;
  const mine = k0 > 1 ? c0 - b0 : c0;
  const before = (await H.scene()).nums;
  await typeArea(H, mine, 'hand', k0 - 1);
  await H.shot('mur — his area typed on a photo');
  await launch(H);
  const off = flat((await H.state()).say);
  const total = k0 * mine + b0;
  H.w.check(
    (await H.scene()).run.ok === false &&
      off.includes(`couvre$`) &&
      off.includes(`=${total}$`) &&
      off.includes(`pas$${c0}$`),
    `mur: Zéro says what HIS photos cover (${off})`,
  );
  H.w.check(
    (await H.page.getAttribute('[data-sn-cover]', 'data-sn-cover')) === String(total),
    'mur: the wall writes what his photos cover',
  );
  const formula = flat(await H.page.locator('[data-tw-formula]').innerText());
  H.w.check(
    (![mine, k0, b0, total, c0].includes(right0) ? !off.includes(`$${right0}$`) : true) &&
      !/x=/.test(off) &&
      (await rowsSeen(H)).length === 0 &&
      (await photosShow(H)).every((s) => s === String(mine)),
    'mur: nothing on screen carries the right area — his photos, no setting played',
  );
  H.w.check(!formula.includes(`x2=${right0}`) || mine === right0, `mur: the formula line keeps HIS area (${formula})`);
  await H.shot('mur — his photos cover another area', { now: true });
  await rest(H);
  const s0 = await H.scene();
  H.w.check(s0.miss === 1 && JSON.stringify(s0.nums) !== JSON.stringify(before), 'mur: a miss, ANOTHER wall');
  // —— the right areas, by hand and by the keys ——
  let strip = false;
  let dark = false;
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'isolate' || s.once) break;
    const [k, b, c] = await wallSeen(H);
    const a = (c - b) / k;
    const [u, v] = rootsOf(a);
    await typeArea(H, a, n % 2 ? 'keys' : 'hand', n % k);
    if (!dark) {
      dark = true;
      await H.theme();
      await H.shot('mur — his area on the wall (dark)');
      await H.theme();
    }
    if (b > 0 && !strip) {
      strip = true;
      await launch(H);
      H.w.check(
        (await H.scene()).run.ok === true && (await rowsSeen(H)).join('|') === `${u},${a}|${v},${a}`,
        'mur: right — the room sets the remote by itself on the two opposite settings',
      );
      const said = flat((await H.state()).say);
      H.w.check(said.includes(`x=${u}$`) && said.includes(`x=${v}$`), 'mur: Zéro states the two solutions');
      await H.shot('mur — the wall covered, the two settings played', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(strip, 'mur: a wall with a strip was met');
  // —— one launch ——
  await once(H);
  H.w.check((await H.state()).battery?.cells === 1, 'mur: ONE launch for the key');
  const [k, b, c] = await wallSeen(H);
  await typeArea(H, (c - b) / k, 'keys');
  await H.shot('mur — the one-launch wall');
  await H.press('Enter');
}

export default {
  keptWorld: { word: 'ile', id: 'riddle-isle' },
  places: {
    echauffement: warmupWalk({ link: /^\/courses\/college\/3e\/nombres_calculs\//, questions: 6 }),
    carre,
    opposes,
    mur,
  },
};
