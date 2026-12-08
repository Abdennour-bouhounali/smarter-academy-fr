// The places of `equation-produit-nul` in « Le monde réglable » (kind `screen`), played BY HAND by
// `e2e/tunable-world.mjs`. The walk reads what a student reads — the projectionist's sentence, the PLATES of the two
// motors on the console, the film's CARD — and computes every answer itself (an area by a product, the solutions by
// trying every value of the remote); it never reads the lesson's answers. In each place a WRONG announcement first
// (the room plays it, shows no right number, deals another question), then the right ones through the student's
// ways: digits typed, ↑ ↓, the − + buttons, ← → between his handles; one launch at the end. At the card he carries
// plate SHAPES from the rack onto the two motors (by hand, and by ← → ↑ ↓) and types each number; first x and x − k² on
// two squares, which the room multiplies into ANOTHER product.
import { flat, focus, has, launch, rest, rowsSeen, said, setHis, settled } from '../lib/tunableScreen.mjs';
import { warmupWalk } from '../lib/tunableWarmup.mjs';

// ───────────────────────── the screen ─────────────────────────
/** The screen as the console SHOWS it: its two lines « largeur 6 m », « hauteur 3 m ». */
async function dimsSaid(H) {
  const read = async (n) => Number(flat(await H.page.locator(`[data-sn-motor="${n}"] b`).innerText()).replace('m', ''));
  return [await read(1), await read(2)];
}
async function ecran(H) {
  H.w.check(
    Boolean(await H.page.$('.sn-root [data-tw-zero="post"][data-tw-mount="foot"]')),
    'écran: Zéro is indoors — on foot, no scooter',
  );
  H.w.check(
    (await H.page.locator('[data-sn-table]').innerText()).includes('s’écriront ici'),
    'écran: his table is empty',
  );
  // —— three images ——
  await setHis(H, { w: 6, h: 3 }, ['buttons']);
  H.w.check(
    (await has(H, '[data-sn-dims="6,3"][data-sn-image="idle"]')) === 1,
    'écran: the curtains and the canvas follow his hands at once',
  );
  await H.shot('écran — his screen set, before the projection');
  await launch(H);
  H.w.check((await rowsSeen(H)).includes('6,3,18'), 'écran: the image of 6 m by 3 m is written in his table: 18 m²');
  H.w.check((await has(H, '[data-sn-area="18"]')) === 1, 'écran: the console counts the area');
  await H.shot('écran — the image and its area', { now: true });
  await rest(H);
  await H.pull();
  await settled(H);
  H.w.check((await H.scene()).served === 1, 'écran: the same image twice counts once');
  await setHis(H, { w: 4, h: 2 }, ['keys']);
  await H.pull();
  await settled(H);
  await setHis(H, { w: 8, h: 5 }, ['type']);
  await H.pull();
  await settled(H);
  // —— the image put out, in two ways ——
  await H.until(() => window.__tunable.state().scene?.kind === 'dark');
  await settled(H);
  H.w.check((await rowsSeen(H)).length === 3, 'écran: his three images stay in the table');
  await launch(H);
  H.w.check(/toujours là/.test((await H.state()).say), 'écran: an image that is still there is told');
  await rest(H);
  await setHis(H, { w: 0, h: 0 }, ['buttons', 'keys']);
  await launch(H);
  H.w.check(/Une seule fermeture suffisait/.test((await H.state()).say), 'écran: shutting both is not a way');
  H.w.check((await H.scene()).found.length === 0, 'écran: nothing found yet');
  await rest(H);
  await setHis(H, { h: 3 }, ['type']);
  await launch(H);
  H.w.check((await has(H, '[data-sn-image="out"]')) === 1, 'écran: a width of 0 m — no image, with the canvas down');
  H.w.check(JSON.stringify((await H.scene()).found) === '["w"]', 'écran: the first way is found');
  await H.shot('écran — the curtains shut: no image', { now: true });
  await rest(H);
  await setHis(H, { h: 4 }, ['keys']);
  await launch(H);
  H.w.check(/autre/.test((await H.state()).say), 'écran: the same way again is not the second one');
  await rest(H);
  H.w.check((await H.scene()).miss === 0, 'écran: a search costs no miss');
  await setHis(H, { w: 5, h: 0 }, ['type', 'buttons']);
  await H.shot('écran — the canvas rolled up, before the projection');
  await H.pull();
  await settled(H);
  // —— areas announced: a WRONG one first ——
  await H.until(() => window.__tunable.state().scene?.kind === 'area');
  await settled(H);
  const [w0, h0] = await dimsSaid(H);
  const n0 = (await H.scene()).nums;
  H.w.check(
    (await has(H, `[data-sn-dims="${w0},${h0}"]`)) === 1,
    `écran: the screen is set as the projectionist says (${w0} × ${h0})`,
  );
  await setHis(H, { y: w0 + h0 }, ['type']);
  H.w.check(
    !flat((await H.state()).formula).includes(`=${w0 * h0}`),
    'écran: before the launch the formula line does not give the area',
  );
  await H.shot('écran — he announces the area');
  await launch(H);
  H.w.check(
    (await H.scene()).run.ok === false && /tu annonçais/.test((await H.state()).say),
    'écran: his area is not the one of the image',
  );
  await rest(H);
  const a0 = await H.scene();
  H.w.check(a0.miss === 1 && JSON.stringify(a0.nums) !== JSON.stringify(n0), 'écran: a miss, ANOTHER screen is set');
  const ways = ['type', 'keys', 'buttons'];
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'area' || s.once) break;
    const [w, h] = await dimsSaid(H);
    await setHis(H, { y: w * h }, [ways[n % ways.length]]);
    if (w * h === 0 && n < 3) {
      await launch(H);
      await H.shot('écran — a size of 0 m: an area of 0 m²', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  // —— one launch ——
  await H.until(() => window.__tunable.state().scene?.once === true);
  await settled(H);
  H.w.check((await H.state()).battery?.cells === 1, 'écran: ONE launch for the key');
  const [w, h] = await dimsSaid(H);
  await setHis(H, { y: w * h }, ['type']);
  await H.shot('écran — the one-launch screen');
  await H.press('Enter');
}

// ───────────────────────── the remote ─────────────────────────
/** A plate as it is written, « x - 4 », « 2x + 6 », « x » → [a, b]. */
const plateOf = (t) => {
  const m = t.match(/^(-?\d*)x(?:\s*([+-])\s*(\d+))?$/);
  const a = m[1] === '' ? 1 : m[1] === '-' ? -1 : Number(m[1]);
  return [a, m[2] ? (m[2] === '+' ? 1 : -1) * Number(m[3]) : 0];
};
/** The two plates of the motors, read on the console. */
const platesSeen = (H) =>
  H.page
    .evaluate(() => [...document.querySelectorAll('[data-sn-plate]')].map((b) => b.dataset.snPlate))
    .then((t) => t.map(plateOf));
/** The values of the remote for which a product of two plates is zero, found by trying each of them. */
const zerosOf = ([p, q]) => {
  const out = [];
  for (let x = -9; x <= 9; x += 1) if ((p[0] * x + p[1]) * (q[0] * x + q[1]) === 0) out.push(x);
  return out;
};
async function telecommande(H) {
  // —— a search: the two values that put the image out ——
  const first = await platesSeen(H);
  const z = zerosOf(first);
  H.w.check(
    z.length === 2,
    `télécommande: the plates on the console give two values (${JSON.stringify(first)} → ${z})`,
  );
  H.w.check(/Les moteurs lisent/.test(await said(H)), 'télécommande: the projectionist reads the plates');
  const x0 = (await H.scene()).his.x;
  H.w.check(!z.includes(x0), 'télécommande: the remote does not start on a solution');
  await H.shot('télécommande — the two plates, before the first try');
  await launch(H);
  const [p, q] = first;
  const product = (p[0] * x0 + p[1]) * (q[0] * x0 + q[1]);
  H.w.check(
    (await rowsSeen(H)).includes([x0, p[0] * x0 + p[1], q[0] * x0 + q[1], product].join(',')),
    'télécommande: his try is a row of the table — x, each factor, the product',
  );
  H.w.check(
    (await has(H, `[data-sn-image="${product < 0 ? 'turned' : 'on'}"]`)) === 1,
    'télécommande: no factor is zero — the image is there (turned over when the product is negative)',
  );
  const words = flat((await H.state()).say);
  H.w.check(
    /Aucunfacteur/.test(words) && !z.some((v) => words.includes(`x=${v}$`)),
    'télécommande: Zéro says HIS product, never a solution',
  );
  await H.shot('télécommande — a try that keeps the image', { now: true });
  await rest(H);
  await setHis(H, { x: z[1] }, ['keys']);
  await launch(H);
  H.w.check((await has(H, '[data-sn-image="out"]')) === 1, 'télécommande: a factor is zero — the image goes out');
  H.w.check(
    (await H.page.getAttribute('[data-sn-found]', 'data-sn-found')) === String(z[1]),
    'télécommande: the value found is kept on the console',
  );
  await H.shot('télécommande — a factor is zero: the image goes out', { now: true });
  await rest(H);
  await H.pull();
  await settled(H);
  H.w.check(/déjà trouvé/.test((await H.state()).say), 'télécommande: the same value again is not the second one');
  await setHis(H, { x: z[0] }, ['buttons']);
  await H.pull();
  await settled(H);
  H.w.check((await H.scene()).miss === 0, 'télécommande: a search costs no miss');
  for (let n = 0; n < 4; n += 1) {
    if ((await H.scene()).kind !== 'zero') break;
    for (const [i, x] of zerosOf(await platesSeen(H)).entries()) {
      await setHis(H, { x }, [i ? 'keys' : 'type']);
      await H.pull();
      await settled(H);
    }
  }
  // —— the two values announced: the sign copied from the plate first ——
  await H.until(() => window.__tunable.state().scene?.kind === 'solve');
  await settled(H);
  const eq0 = await platesSeen(H);
  const [u0, v0] = zerosOf(eq0);
  const n0 = (await H.scene()).nums;
  const neg = u0 < 0 ? u0 : v0;
  const other = u0 < 0 ? v0 : u0;
  await setHis(H, { s1: -neg, s2: other }, ['type', 'keys']);
  await H.shot('télécommande — two values announced');
  await launch(H);
  const off = flat((await H.state()).say);
  H.w.check(
    (await H.scene()).run.ok === false && /nes’éteintpas/.test(off),
    'télécommande: a sign copied from the plate does not put the image out',
  );
  H.w.check(!off.includes(`x=${neg}$`), 'télécommande: the solution he missed is not said');
  await H.shot('télécommande — his value keeps the image', { now: true });
  await rest(H);
  const a0 = await H.scene();
  H.w.check(a0.miss === 1 && JSON.stringify(a0.nums) !== JSON.stringify(n0), 'télécommande: a miss, ANOTHER equation');
  const ways = [['type', 'keys'], ['buttons'], ['keys']];
  let coefSeen = false;
  for (let n = 0; n < 10; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'solve' || s.once) break;
    const plates = await platesSeen(H);
    const [u, v] = zerosOf(plates);
    await setHis(H, { s1: u, s2: v }, ways[n % ways.length]);
    if (!coefSeen && plates.some((f) => f[0] > 1)) {
      coefSeen = true;
      await H.theme();
      await H.shot('télécommande — a plate with a coefficient (dark)');
      await H.theme();
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'télécommande: both values put the image out');
      await H.shot('télécommande — both values put the image out', { now: true });
      await rest(H);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(coefSeen, 'télécommande: a plate with a coefficient was met');
  // —— one launch ——
  await H.until(() => window.__tunable.state().scene?.once === true);
  await settled(H);
  H.w.check((await H.state()).battery?.cells === 1, 'télécommande: ONE launch for the key');
  const [u, v] = zerosOf(await platesSeen(H));
  await setHis(H, { s1: v, s2: u }, ['keys', 'buttons']);
  await H.shot('télécommande — the one-launch equation');
  await H.press('Enter');
}

// ───────────────────────── the film's card ─────────────────────────
/** The card as it is written: « x^2 - 5x » → a common factor, k = 5; « x^2 - 36 » → two squares, k = 6. */
async function cardSeen(H) {
  const t = await H.page.getAttribute('[data-sn-card]', 'data-sn-card');
  const common = t.match(/^x\^2 - (\d+)x$/);
  if (common) return { t, common: true, k: Number(common[1]), at: (x) => x * x - Number(common[1]) * x };
  const n = Number(t.match(/^x\^2 - (\d+)$/)[1]);
  return { t, common: false, k: Math.round(Math.sqrt(n)), at: (x) => x * x - n };
}
/** His plates on the console: the two holders, « x », « minus:7 », « plus: » or empty. */
const holdsSeen = (H) =>
  H.page.evaluate(() => [...document.querySelectorAll('[data-sn-holder]')].map((b) => b.dataset.snHolds));
/** The plates that factorise a card, computed here: x and x − k, or x + k and x − k. */
const rightPlates = (card) =>
  card.common
    ? [
        ['x', null],
        ['minus', card.k],
      ]
    : [
        ['plus', card.k],
        ['minus', card.k],
      ];
const plateText = ([m, k]) => (m === 'x' ? 'x' : `x ${m === 'minus' ? '-' : '+'} ${k}`);
const prodText = (p, q) => [p, q].map((f) => (f[0] === 'x' ? 'x' : `(${plateText(f)})`)).join('');
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** His number typed into the ☐ in focus, digit by digit (the hint says so). */
async function typeBox(H, k) {
  H.w.check(
    /tapelenombre/.test(flat(await H.page.locator('[data-sn-bar]').innerText())),
    'carte: the bar says « ⌨ tape le nombre » while a ☐ is in focus',
  );
  for (const digit of String(k)) await H.press(digit);
}
/** A plate laid BY HAND: the shape carried from the rack onto the motor, then its number typed in its ☐. */
async function layByHand(H, motor, [shape, k]) {
  await H.dragTo(`[data-sn-shape="${shape}"]`, `[data-sn-holder="${motor}"]`);
  if (k === null) return;
  await H.click(`[data-sn-holder="${motor}"] [data-sn-num] b`);
  await typeBox(H, k);
}
/** A plate laid BY THE KEYS: → ← to the motor, ↑ ↓ through the shapes, the digits. */
async function layByKeys(H, motor, [shape, k]) {
  await focus(H, `k${motor}`);
  for (let n = 0; n < 3 && (await H.scene()).his[`m${motor}`] !== shape; n += 1)
    await H.press(shape === 'plus' ? 'ArrowDown' : 'ArrowUp');
  if (k !== null) await typeBox(H, k);
}
async function setPlates(H, plates, how) {
  for (const [i, plate] of plates.entries()) await (how === 'hand' ? layByHand : layByKeys)(H, i + 1, plate);
  const his = (await H.scene()).his;
  H.w.check(
    plates.every(([m, k], i) => his[`m${i + 1}`] === m && (k === null || his[`k${i + 1}`] === k)),
    `carte: his plates ${JSON.stringify(plates)} laid by ${how} (${JSON.stringify(his)})`,
  );
}
async function carte(H) {
  // —— the motors are empty, the rack holds three shapes ——
  H.w.check((await holdsSeen(H)).join('|') === '|', 'carte: the plate holders of both motors are empty');
  H.w.check((await has(H, '[data-sn-shape]')) === 3, 'carte: the rack holds three plate shapes: x, x − ☐, x + ☐');
  H.w.check((await said(H)).includes('La carte dit'), 'carte: the projectionist reads the card');
  await H.press('Enter');
  await H.page.waitForTimeout(300);
  H.w.check(
    (await H.scene()).tries === 0 && /chaquemoteur/.test(flat((await H.state()).say)),
    'carte: empty motors — no launch, he is told to lay a plate on each',
  );
  // —— a WRONG try first: the common factor read on two squares, x and x − k² ——
  const c0 = await cardSeen(H);
  const n0 = (await H.scene()).nums;
  H.w.check(!/x$/.test(c0.t), `carte: the first card is two squares (${c0.t})`);
  await setPlates(
    H,
    [
      ['x', null],
      ['minus', c0.k * c0.k],
    ],
    'hand',
  );
  await H.shot('carte — x and x − k² laid on the motors, before the test');
  await launch(H);
  H.w.check((await H.scene()).run.ok === false, 'carte: his plates do not give the card');
  const words = flat((await H.state()).say);
  H.w.check(
    words.includes(flat(`$x^2 - ${c0.k * c0.k}x$`)) && words.includes(flat(`pas $${c0.t}$`)),
    `carte: Zéro says what HIS plates give (${words})`,
  );
  H.w.check(
    (await H.page.getAttribute('[data-sn-mine]', 'data-sn-mine')) === `x^2 - ${c0.k * c0.k}x`,
    'carte: HIS product, developed, is written beside the card',
  );
  H.w.check(/\\neq/.test((await H.state()).formula), 'carte: the formula line writes his product ≠ the card');
  const seen = flat(
    `${await H.page.locator('.sn-root').innerText()} ${(await H.state()).say} ${(await H.state()).formula}`,
  );
  H.w.check(
    !new RegExp(`x[+−-]${c0.k}(?!\\d)`).test(seen),
    'carte: nothing on screen, nor in what Zéro says, carries the right plates',
  );
  H.w.check((await has(H, '.mt-table__row.is-off')) === 1, 'carte: the row where card and plates part is marked');
  await H.shot('carte — his plates give another product', { now: true });
  await rest(H);
  const a0 = await H.scene();
  H.w.check(a0.miss === 1 && JSON.stringify(a0.nums) !== JSON.stringify(n0), 'carte: a miss, ANOTHER card');
  H.w.check((await holdsSeen(H)).join('|') === '|', 'carte: the new card comes with empty motors');
  // —— the right plates, by hand and by the keys, both kinds of card ——
  const types = new Set();
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (s.kind !== 'plates' || s.once) break;
    const card = await cardSeen(H);
    const how = n % 2 ? 'keys' : 'hand';
    const plates = rightPlates(card);
    types.add(`${card.common ? 'common' : 'squares'} by ${how}`);
    if (n === 0) {
      // the plates laid the other way round, then carried from one motor to the other: either order is right
      await setPlates(H, [plates[1], plates[0]], how);
      await H.dragTo('[data-sn-holder="1"]', '[data-sn-holder="2"]');
      const his = (await H.scene()).his;
      H.w.check(
        his.m1 === plates[0][0] && his.m2 === plates[1][0],
        'carte: a plate carried onto the other motor swaps them',
      );
      await H.shot('carte — the plates of a common factor');
      await launch(H);
      H.w.check((await H.scene()).run.ok === true, 'carte: his plates give the card');
      H.w.check((await rowsSeen(H)).length === 3, 'carte: three values of x compared, all equal');
      H.w.check(
        (await has(H, '[data-sn-image="out"]')) === 1,
        'carte: the remote turns by itself — the image goes out',
      );
      await H.shot('carte — right plates: the image goes out', { now: true });
      await rest(H);
    } else if (n === 1) {
      // by the keys, a digit too many erased with ⌫
      await setPlates(H, plates, how);
      await H.press('9');
      await H.press('Backspace');
      H.w.check((await H.scene()).his.k2 === plates[1][1], 'carte: ⌫ erases the last digit typed');
      await H.theme();
      await H.shot('carte — the plates of two squares (dark)');
      await H.theme();
      await H.pull();
      await settled(H);
    } else {
      await setPlates(H, plates, how);
      await H.pull();
      await settled(H);
    }
  }
  H.w.check(
    types.has('common by hand') && types.has('squares by keys'),
    `carte: both cards right, by hand and by the keys (${[...types]})`,
  );
  // —— one launch ——
  await H.until(() => window.__tunable.state().scene?.once === true);
  await settled(H);
  H.w.check((await H.state()).battery?.cells === 1, 'carte: ONE launch for the key');
  const card = await cardSeen(H);
  const plates = rightPlates(card);
  await layByKeys(H, 1, plates[0]);
  await layByHand(H, 2, plates[1]);
  EXAMPLES.carte = new RegExp(esc(`${card.t} = ${prodText(...plates)}`));
  await H.shot('carte — the one-launch card');
  await H.press('Enter');
}
const EXAMPLES = {};

export default {
  keptWorld: { word: 'ile', id: 'riddle-isle' },
  // « Ton exemple » of the card: HIS last plates there (set by the walk once it has laid them)
  examples: EXAMPLES,
  places: {
    echauffement: warmupWalk({ link: /^\/courses\/college\/3e\/nombres_calculs\//, questions: 6 }),
    ecran,
    telecommande,
    carte,
  },
};
