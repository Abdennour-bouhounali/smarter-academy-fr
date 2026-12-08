// The places of `notion-de-fonction` in « Le monde réglable », played BY HAND by `e2e/tunable-world.mjs`. The walk
// computes every price itself (g = 4x + 3, h = 6x + 2, p = 2x + 1 — the lesson's functions, written again here, never
// read from the lesson's answers); it announces a WRONG price first in each place, then the right ones, through the
// three ways a student has: digits typed, the till's buttons, ↑ ↓ (⇧ for tens); and the hand on what the lesson
// handles: a customer LED through the machine (its number changes arch after arch under his hand), a customer carried
// to the head of the queue, an arch tapped, a line of the borne tapped, the graph read with the pointer.
const g = (x) => 4 * x + 3;
const h = (x) => 6 * x + 2;
const hours = (y) => (y - 1) / 2;
const p = (x) => 2 * x + 1;

/** Sets the till to `y`: 'type' (digits), 'buttons' (−10 − + +10), 'keys' (↑ ↓, ⇧ for tens). */
async function setTill(H, y, how) {
  const { till, fresh } = await H.scene();
  if (how === 'type') return H.typeNumber(y);
  let d = y - (fresh ? 0 : till);
  const big =
    how === 'buttons'
      ? (up) => H.click(`[data-fl-till="${up ? '+10' : '-10'}"]`)
      : (up) => H.press(up ? 'Shift+ArrowUp' : 'Shift+ArrowDown');
  const one =
    how === 'buttons'
      ? (up) => H.click(`[data-fl-till="${up ? '+1' : '-1'}"]`)
      : (up) => H.press(up ? 'ArrowUp' : 'ArrowDown');
  while (Math.abs(d) >= 10) {
    await big(d > 0);
    d += d > 0 ? -10 : 10;
  }
  for (; d !== 0; d += d > 0 ? -1 : 1) await one(d > 0);
  return undefined;
}

/**
 * THE CUSTOMER LED BY HAND through the machine `f = a·x + b` (owner, 2026-12-05: « drag the person to ×4 and see the
 * result, then to +3 »): the head of the queue is taken and pulled to the right. Stopped between the two arches, it
 * carries a·x and the first arch's strip shows it, the second arch has done nothing yet; brought on, the second
 * strip shows a·x + b; let go, it ends at the till. It IS the launch.
 */
async function leadThrough(H, a, b, label) {
  const { page, w } = H;
  const s0 = await H.scene();
  const x = s0.head;
  const who = await page.locator(`[data-fl-who="${x}"]`).first().boundingBox();
  const a0 = await page.locator('[data-fl-arch="0"]').boundingBox();
  const a1 = await page.locator('[data-fl-arch="1"]').boundingBox();
  if (!w.check(Boolean(who && a0 && a1), `${label}: the head of the queue and the two arches are on screen`))
    return H.pull();
  w.check(
    (await page.locator('[data-fl-lead]').count()) === 1,
    `${label}: the scene offers the gesture (« fais-moi passer »)`,
  );
  const y = who.y + who.height / 2;
  const x0 = who.x + who.width / 2;
  const mid = (a0.x + a0.width / 2 + a1.x + a1.width / 2) / 2;
  await page.mouse.move(x0, y);
  await page.mouse.down();
  await page.mouse.move(x0 + (mid - x0) / 2, y, { steps: 10 });
  await page.mouse.move(mid, y, { steps: 10 });
  await page.waitForTimeout(700);
  const out0 = (
    await page
      .locator('[data-fl-out="0"]')
      .innerText()
      .catch(() => '')
  ).replace(/\s/g, '');
  w.check(
    out0.includes(String(a * x)),
    `${label}: led out of the first arch, ${x} became ${a * x} (its strip: « ${out0} »)`,
  );
  w.check((await page.locator('[data-fl-out="1"]').count()) === 0, `${label}: the second arch has done nothing yet`);
  w.check((await H.scene()).running, `${label}: leading the customer in is the launch`);
  await H.shot(`${label} — the customer in his hand, between the arches`, { now: true });
  await page.mouse.move(a1.x + a1.width + 60, y, { steps: 12 });
  await page.waitForTimeout(700);
  const out1 = (
    await page
      .locator('[data-fl-out="1"]')
      .innerText()
      .catch(() => '')
  ).replace(/\s/g, '');
  w.check(
    out1.includes(String(a * x + b)),
    `${label}: led out of the second arch, it carries ${a * x + b} (« ${out1} »)`,
  );
  await page.mouse.up();
  await H.idle();
  return undefined;
}

/** Serves the queue of the goal `goal` (one launch per customer); the first announcement is wrong when `wrong`. */
async function serveAll(H, f, goal, { wrong = false, label, ways = ['type', 'buttons', 'keys'], lead = null }) {
  let n = 0;
  for (let guard = 0; guard < 10; guard += 1) {
    const s = await H.scene();
    if (s.goal !== goal || s.done) return;
    const y = f(s.head);
    if (wrong && n === 0) {
      await setTill(H, y + 1, 'type');
      const before = await H.state();
      H.w.check(
        !before.formula.includes(`= ${y}$`) && !before.say.includes(`$${y}$`),
        `${label}: before the launch, nothing shows the price the machine will count (${y})`,
      );
      await H.shot(`${label} — his announcement, before the launch`);
      await H.press('Enter');
      await H.page.waitForTimeout(1300);
      const mid = await H.scene();
      H.w.check(mid.tickets.includes(`~${y + 1}`), `${label}: his announcement is printed beside the run`);
      await H.shot(`${label} — the ghost beside the run`, { now: true });
      await H.idle();
      const after = await H.scene();
      H.w.check(after.miss >= 1, `${label}: the other price counted as a miss, a new customer steps up`);
    } else {
      const how = ways[n % ways.length];
      await setTill(H, y, how);
      H.w.check((await H.scene()).till === y, `${label}: the till set to ${y} (${how})`);
      // one customer in two is led through the machine by hand, the other launched with « Lancer »
      if (lead && n % 2 === 1) await leadThrough(H, lead[0], lead[1], label);
      else await H.pull();
    }
    n += 1;
  }
}

/**
 * THE HAND ON WHAT THE LESSON HANDLES, at Léa's before any launch: an arch tapped says what it does; the last customer
 * CARRIED to the front of the queue is the one served; the head pulled toward the machine with NO price announced
 * comes back (nothing is launched); the decor answers nothing.
 */
async function handOnTheWorld(H) {
  const { page, w } = H;
  await H.click('[data-fl-arch-hit="0"]');
  const tip = await page
    .locator('[data-fl-tip]')
    .innerText()
    .catch(() => '');
  w.check(/multiplie/.test(tip) && /4/.test(tip), `lea: a tap on the first arch says what it does (« ${tip.trim()} »)`);
  const before = await H.scene();
  const last = before.queue.at(-1);
  const from = await page.locator(`[data-fl-who="${last}"]`).first().boundingBox();
  const to = await page.locator(`[data-fl-who="${before.head}"]`).first().boundingBox();
  if (w.check(Boolean(from && to), 'lea: the first and the last customer are on screen')) {
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(to.x + to.width + 20, to.y + to.height / 2, { steps: 12 });
    await page.mouse.up();
    await page.waitForTimeout(900);
  }
  const after = await H.scene();
  w.check(
    after.head === last && after.fresh,
    `lea: the customer he carried to the front (${last}) is the one served now, his till waits (${JSON.stringify(after.queue)})`,
  );
  await H.shot('lea — a customer carried to the front of the queue');
  // no price announced: the head pulled toward the machine is not launched
  const hd = await page.locator(`[data-fl-who="${after.head}"]`).first().boundingBox();
  await page.mouse.move(hd.x + hd.width / 2, hd.y + hd.height / 2);
  await page.mouse.down();
  await page.mouse.move(hd.x + hd.width / 2 + 300, hd.y + hd.height / 2, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  const still = await H.scene();
  w.check(
    !still.running && still.head === after.head,
    'lea: with no price announced, the customer pulled to the machine comes back',
  );
  w.check(
    (await page.locator('[data-fl-lead]').count()) === 0,
    'lea: the gesture is not offered before a price is announced',
  );
  w.check(
    (await page.locator('[data-poke], [data-fl-purse], [data-fl-knob]').count()) === 0,
    'lea: the decor is a picture (nothing of it is a handle)',
  );
}

/**
 * THE GRAPH READ WITH THE POINTER: a row of the roll under the pointer lights its point and draws its two readings;
 * « Agrandir » opens the graph large, where the pointer slid over it reads a point and its sentence.
 */
async function readTheGraph(H, label) {
  const { page, w } = H;
  if (!(await page.locator('[data-tw-inst="neon"] [data-tw-plot]').count())) return;
  const row = page.locator('[data-tw-row]').first();
  const x = await row.getAttribute('data-tw-row');
  await row.hover();
  w.check(
    (await page.locator(`[data-tw-read="${x}"]`).count()) === 1,
    `${label}: a row of the roll under the pointer draws its point's readings (x = ${x})`,
  );
  await H.click('[data-tw-neon-open]');
  const big = await page.locator('[data-tw-plot="big"]').boundingBox();
  if (w.check(Boolean(big), `${label}: the graph opens large`)) {
    await page.mouse.move(big.x + big.width * 0.3, big.y + big.height / 2);
    await page.mouse.move(big.x + big.width * 0.35, big.y + big.height / 2, { steps: 3 });
    const say = await page.locator('[data-tw-neon-say]').innerText();
    w.check(
      /→/.test(say),
      `${label}: the pointer on the large graph reads a point (« ${say.replace(/\s+/g, ' ').trim()} »)`,
    );
    await H.shot(`${label} — the graph read in large`, { now: true });
    await H.click('[data-tw-neon-close]');
    w.check((await page.locator('[data-tw-neon-big]').count()) === 0, `${label}: the large graph closes`);
  }
}

/** A one-launch goal of mode image: the right price, typed. */
async function oneLaunch(H, f, label) {
  const s = await H.scene();
  H.w.check(s.kind === 'once' && (await H.state()).battery?.cells === 1, `${label}: ONE launch for this order`);
  await H.shot(`${label} — the one-launch order`);
  await setTill(H, f(s.head), 'type');
  await H.press('Enter');
}

/**
 * « L’échauffement »: a lane that is NOT the right one first (the world says what is wrong with his choice, shows no
 * right answer, and gives ONE other question on the same idea), then the right lanes with ↑ ↓ and « Foncer ».
 */
async function warmup(H) {
  const aim = async (lane) => {
    for (let n = 0; n < 4; n += 1) {
      const s = await H.scene();
      if (s.lane === lane) return;
      await H.press(s.lane < lane ? 'ArrowDown' : 'ArrowUp');
    }
  };
  const first = await H.scene();
  const st = await H.state();
  H.w.check(
    st.formula.length > 3 && first.total >= 3,
    `warm-up: the question is on top (« ${st.formula} »), ${first.total} questions`,
  );
  const gates = await H.page.locator('[data-wu-gate]').count();
  H.w.check(gates === 3, 'warm-up: three answers, one per lane (top, middle, bottom)');
  const ys = await H.page.$$eval('[data-wu-gate]', (e) => e.map((g) => Math.round(g.getBoundingClientRect().top)));
  H.w.check(ys[0] < ys[1] && ys[1] < ys[2], 'warm-up: the three answers are stacked top – middle – bottom');
  const wrong = (first.right + 1) % 3;
  await aim(wrong);
  await H.shot('échauffement — the question on top, his lane chosen');
  await H.press('Enter');
  await H.until(() => window.__tunable.state().scene.phase === 'hit');
  await H.page.waitForTimeout(400);
  const hit = await H.page.evaluate(() => ({
    ok: document.querySelectorAll('[data-wu-gate].is-ok').length,
    shown: [...document.querySelectorAll('[data-wu-gate]')].filter((g) => !g.classList.contains('is-gone')).length,
  }));
  H.w.check(hit.ok === 0 && hit.shown === 1, 'warm-up: after another lane, NO answer is marked right (only his stays)');
  H.w.check((await H.state()).say.length > 8, 'warm-up: Zéro says what is wrong with his choice');
  await H.shot('échauffement — another lane: what is wrong with his choice', { now: true });
  await H.until(() => window.__tunable.state().scene.phase === 'ask');
  const again = await H.scene();
  H.w.check(again.second && again.n === first.n, 'warm-up: ONE other question on the same idea');
  for (let guard = 0; guard < 90; guard += 1) {
    const s = await H.state();
    if (s.card) break;
    if (s.scene?.phase !== 'ask') {
      await H.page.waitForTimeout(300);
      continue;
    }
    await aim(s.scene.right);
    await H.press('Enter');
    await H.page.waitForTimeout(700);
  }
  await H.until(() => window.__tunable.state().card != null);
  const bilan = await H.page.evaluate(() => ({
    weak: [...document.querySelectorAll('[data-tw-report] .is-weak')].length,
    ok: [...document.querySelectorAll('[data-tw-report] .is-ok')].length,
    link: document.querySelector('[data-tw-revise]')?.getAttribute('data-tw-revise') ?? null,
  }));
  H.w.check(bilan.weak === 1 && bilan.ok >= 2, `warm-up: the end card — ${bilan.weak} to revise, ${bilan.ok} acquired`);
  H.w.check(
    /^\/courses\/college\/[45]e\//.test(bilan.link ?? ''),
    `warm-up: « À revoir » links to its lesson (${bilan.link})`,
  );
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
  places: {
    echauffement: warmup,
    async lea(H) {
      await handOnTheWorld(H);
      await serveAll(H, g, 0, { wrong: true, label: 'lea', lead: [4, 3] });
      H.w.check(
        (await H.scene()).again === 1,
        'lea: one customer asked for a number already served — the earlier receipt came out again beside his',
      );
      await H.until(() => window.__tunable.state().scene?.kind === 'once');
      await oneLaunch(H, g, 'lea');
    },

    async bowling(H) {
      // THE HIDDEN MACHINE: balls rolled in by hand, his machine built, test balls through both
      const { page, w } = H;
      const s0 = await H.scene();
      w.check(
        s0.kind === 'find' && s0.probes.length === 0 && !s0.open,
        'bowling: the machine is shut, nothing rolled yet',
      );
      await H.dragTo('[data-my-ball="2"]', '[data-my-house]');
      await H.idle();
      await H.click('[data-my-ball="0"]');
      await H.idle();
      await H.dragTo('[data-my-ball="2"]', '[data-my-house]');
      await H.idle();
      const s1 = await H.scene();
      w.check(
        JSON.stringify(s1.probes) ===
          JSON.stringify([
            [2, h(2)],
            [0, h(0)],
          ]),
        `bowling: two balls rolled (one twice) printed their prices on the lane's screen (${JSON.stringify(s1.probes)})`,
      );
      w.check(
        /même/.test((await H.state()).say),
        'bowling: the same ball rolled again comes out with the same price, and Zéro says so',
      );
      // his machine, wrong first: × 5 then + 2
      await H.dragTo('[data-my-chip="times"]', '[data-my-slot="0"]');
      await H.typeNumber(5);
      await H.dragTo('[data-my-chip="plus"]', '[data-my-slot="1"]');
      w.check(
        JSON.stringify((await H.scene()).slots) === JSON.stringify(['times:5', 'plus:2']),
        `bowling: he built × 5 then + 2 (${JSON.stringify((await H.scene()).slots)})`,
      );
      await H.shot('bowling — his machine under the hidden one');
      await H.theme();
      await H.shot('bowling — his machine under the hidden one (dark)');
      await H.theme();
      // HE chooses the test balls: none chosen, « Tester » does nothing
      await H.click('[data-my-value="0"]');
      await H.press('Enter');
      w.check(
        (await H.scene()).lamp === null && (await H.scene()).miss === 0,
        'bowling: no test ball chosen — « Tester » waits',
      );
      await H.click('[data-my-test="4"]');
      w.check(
        JSON.stringify((await H.scene()).picked) === '[4]' && (await H.scene()).handle === 'test',
        'bowling: a test ball chosen by a tap',
      );
      await H.pull();
      const bad = await H.scene();
      w.check(
        bad.miss === 1 && bad.lamp === 'diff' && !bad.open,
        'bowling: a test ball comes out different — a miss, the machine stays shut',
      );
      const txt = await page.locator('.my-root').innerText();
      const said = (await H.state()).say;
      w.check(
        !txt.includes(String(h(4))) && !said.includes(`$${h(4)}$`),
        `bowling: the hidden machine's price for the test ball (${h(4)}) is shown nowhere`,
      );
      await H.shot('bowling — a test ball comes out different');
      // the two cards swapped by a drag (the order counts), then put back, then the number corrected
      await H.dragTo('[data-my-slot="0"] .my-card__strip', '[data-my-slot="1"] .my-card__strip');
      w.check(
        JSON.stringify((await H.scene()).slots) === JSON.stringify(['plus:2', 'times:5']),
        'bowling: two cards swapped by a drag',
      );
      await H.dragTo('[data-my-slot="0"] .my-card__strip', '[data-my-slot="1"] .my-card__strip');
      // a machine that is NOT the bowling's but agrees on the ball 4: × 5 then + 6 — one ball proves nothing
      await H.click('[data-my-value="1"]');
      await H.typeNumber(6);
      await H.click('[data-my-test="4"]');
      await H.click('[data-my-test="4"]');
      w.check(
        JSON.stringify((await H.scene()).picked) === '[4]',
        'bowling: a tap puts a test ball back, another takes it again',
      );
      await H.pull();
      const one = await H.scene();
      w.check(
        one.lamp === 'same' && !one.open && one.miss === 1,
        'bowling: ONE test ball agrees with a machine that is not the right one — no miss, the machine stays shut',
      );
      w.check(/d’essai pour être sûr/.test((await H.state()).say), 'bowling: Zéro asks for more test balls');
      await H.shot('bowling — one test ball agrees, the machine stays shut');
      // two more, by the keys: a digit takes the ball that carries it
      await H.click('[data-my-test="7"]');
      await H.press('9');
      w.check(JSON.stringify((await H.scene()).picked) === '[4,7,9]', 'bowling: a test ball chosen by its digit');
      await H.pull();
      const two = await H.scene();
      w.check(
        two.miss === 2 && two.lamp === 'diff' && !two.open,
        'bowling: the second test ball comes out different — a miss',
      );
      // the right machine
      await H.click('[data-my-value="0"]');
      await H.typeNumber(6);
      await H.click('[data-my-value="1"]');
      await H.typeNumber(2);
      w.check(
        JSON.stringify((await H.scene()).slots) === JSON.stringify(['times:6', 'plus:2']),
        'bowling: × 6 then + 2',
      );
      await H.pull();
    },

    async borne(H) {
      // THE WRITING IS THE UNKNOWN — a receipt's numbers carried into the line, a receipt thrown away, lines typed
      const { w } = H;
      const s0 = await H.scene();
      w.check(
        s0.kind === 'write' && s0.x === 4 && s0.form === 'paren',
        `borne: a receipt of 4 menus to write as g( ) = (${s0.kind})`,
      );
      await H.shot('borne — a receipt and a line with two holes');
      // the wrong way round first: the price between the parentheses
      await H.dragTo('[data-nt-num="y"]', '[data-nt-hole="in"]');
      await H.dragTo('[data-nt-num="x"]', '[data-nt-hole="out"]');
      w.check(
        JSON.stringify((await H.scene()).holes) === JSON.stringify({ in: 'y', out: 'x' }),
        'borne: the two numbers of the receipt sit in the holes (the wrong way round)',
      );
      await H.shot('borne — his line, the wrong way round');
      await H.pull();
      await H.until(() => window.__tunable.state().scene?.settled);
      const s1 = await H.scene();
      w.check(
        s1.miss === 1 && s1.x === 4 && s1.holes.in === null && s1.written.length === 0,
        'borne: the kiosk read HIS line — a miss, the same receipt, the holes empty, nothing kept',
      );
      w.check(
        (await H.state()).say.includes(`$${g(g(4))}$`),
        `borne: the kiosk counted what he put in (${g(4)} menus → ${g(g(4))} €)`,
      );
      await H.dragTo('[data-nt-num="x"]', '[data-nt-hole="in"]');
      await H.dragTo('[data-nt-num="y"]', '[data-nt-hole="out"]');
      await H.pull();
      await H.until(() => window.__tunable.state().scene?.x === 7 && window.__tunable.state().scene?.settled);
      const s2 = await H.scene();
      w.check(
        s2.form === 'arrow' && s2.written.length === 1,
        'borne: the line stays on the screen; the next one takes the arrow',
      );
      await H.press('ArrowRight');
      w.check(
        JSON.stringify((await H.scene()).holes) === JSON.stringify({ in: 'x', out: 'y' }),
        'borne: ← → lay the two numbers by the keys',
      );
      await H.shot('borne — the line with the arrow');
      await H.pull();
      await H.until(() => window.__tunable.state().scene?.kind === 'single' && window.__tunable.state().scene?.settled);
      await readTheGraph(H, 'borne');
      // two receipts for 3 menus: the TRUE one thrown away first
      const d0 = await H.scene();
      w.check(
        d0.x === 3 && d0.pair.includes(g(3)) && d0.pair.length === 2,
        `borne: two receipts for 3 menus (${d0.pair})`,
      );
      await H.shot('borne — two receipts, one cannot exist');
      await H.dragTo(`[data-nt-slip="${d0.pair.indexOf(g(3))}"]`, '[data-nt-bin]');
      w.check((await H.scene()).binned === d0.pair.indexOf(g(3)), 'borne: a receipt carried to the bin');
      await H.pull();
      await H.until(() => window.__tunable.state().scene?.x === 6 && window.__tunable.state().scene?.settled);
      const d1 = await H.scene();
      w.check(
        d1.miss === 2 && d1.kind === 'single',
        'borne: the kiosk printed another price than the receipt kept — two other receipts',
      );
      await H.press(d1.pair.indexOf(g(6)) === 0 ? 'ArrowRight' : 'ArrowLeft');
      w.check((await H.scene()).binned === 1 - d1.pair.indexOf(g(6)), 'borne: ← → choose the receipt thrown away');
      await H.shot('borne — the false receipt in the bin');
      await H.pull();
      await H.until(() => window.__tunable.state().scene?.kind === 'say' && window.__tunable.state().scene?.settled);
      // customers who speak the notation: a wrong price first, then the right ones
      const a0 = await H.scene();
      await H.shot('borne — a customer speaks the notation');
      await H.typeNumber(g(a0.x) + 1);
      await H.pull();
      await H.until(() => window.__tunable.state().scene?.settled);
      const a1 = await H.scene();
      w.check(a1.miss === 3 && a1.x !== a0.x && a1.fresh, 'borne: a wrong price — another customer, an empty field');
      for (let i = 0; i < 4 && (await H.scene()).kind === 'say'; i += 1) {
        const a = await H.scene();
        await H.typeNumber(g(a.x));
        await H.pull();
        await H.until(() => window.__tunable.state().scene?.settled);
      }
      const o = await H.scene();
      w.check(
        o.kind === 'once' && (await H.state()).battery?.cells === 1,
        `borne: ONE launch for this line (${o.kind})`,
      );
      await H.shot('borne — the one-launch line');
      await H.typeNumber(g(o.x));
      await H.press('Enter');
    },

    async parking(H) {
      // THE PRICE KNOWN, THE HOURS LOOKED FOR — a lost ticket carried to a car, the word tags, the typed answers
      const { page, w } = H;
      const s0 = await H.scene();
      w.check(s0.kind === 'match' && s0.ticket === 9, `parking: a lost ticket of 9 € and parked cars (${s0.kind})`);
      await H.shot('parking — a lost ticket');
      // a wrong car first: the ticket carried to the car of 5 h
      await H.dragTo('[data-pk-ticket]', '[data-pk-car="5"]');
      await H.idle();
      const s1 = await H.scene();
      w.check(
        s1.miss === 1 && s1.ticket === 9 && s1.cars.find((c) => c.h === 5).known === p(5),
        `parking: the car of 5 h pays ${p(5)} € — not the ticket; it comes back with its price known`,
      );
      w.check(
        !(await H.state()).say.includes('$4$'),
        'parking: after a wrong car, nothing names the car that paid the ticket',
      );
      await H.shot('parking — the wrong car came back with its own price');
      await H.dragTo('[data-pk-ticket]', '[data-pk-car="4"]');
      await H.idle();
      w.check((await H.scene()).ticket === 15, 'parking: the car of 4 h paid 9 € — the next lost ticket is 15 €');
      // the second ticket by the keys: → chooses the car, Entrée tries it
      for (let i = 0; i < 6 && (await H.scene()).kind === 'match'; i += 1) {
        const st = await H.scene();
        const live = st.cars.filter((c) => !c.gone).map((c) => c.h);
        w.check(live.includes(7), 'parking: the car of 7 h is still parked');
        await page.locator('[data-pk-car="7"]').dispatchEvent('pointerdown');
        await H.pull();
      }
      await H.until(() => window.__tunable.state().scene?.kind === 'words');
      // the two words, laid the wrong way round first
      await H.dragTo('[data-pk-tag="image"]', '[data-pk-zone="x"]');
      await H.dragTo('[data-pk-tag="antecedent"]', '[data-pk-zone="y"]');
      w.check(
        JSON.stringify((await H.scene()).tags) === JSON.stringify({ image: 'x', antecedent: 'y' }),
        'parking: the two tags laid on the receipt (the wrong way round)',
      );
      await H.shot('parking — the two words on the receipt');
      await H.pull();
      const sw1 = await H.scene();
      w.check(
        sw1.miss === 2 && sw1.receipt === 3,
        'parking: his sentence was run — a miss, the same receipt, the tags back',
      );
      await H.dragTo('[data-pk-tag="image"]', '[data-pk-zone="y"]');
      await H.dragTo('[data-pk-tag="antecedent"]', '[data-pk-zone="x"]');
      await H.pull();
      w.check((await H.scene()).receipt === 6, 'parking: the right sentence — the next receipt');
      await H.press('ArrowRight');
      w.check(
        JSON.stringify((await H.scene()).tags) === JSON.stringify({ image: 'y', antecedent: 'x' }),
        'parking: ← → lay the two tags by the keys',
      );
      await H.pull();
      await H.until(() => window.__tunable.state().scene?.kind === 'ask');
      // a driver asks an image: the price typed; then an antecedent: wrong hours first, then the right ones
      await H.until(() => window.__tunable.state().scene?.settled);
      const a1 = await H.scene();
      w.check(a1.item.word === 'image', `parking: a driver asks an image (${JSON.stringify(a1.item)})`);
      await H.shot('parking — a customer asks for an image');
      await H.typeNumber(p(a1.item.x));
      await H.pull();
      await H.until(() => window.__tunable.state().scene?.item?.word === 'antecedent');
      await H.until(() => window.__tunable.state().scene?.settled);
      const a2 = await H.scene();
      await H.shot('parking — a customer asks for an antecedent');
      await H.typeNumber(hours(a2.item.y) + 1);
      await H.pull();
      const a3 = await H.scene();
      w.check(
        a3.item?.y === a2.item.y && a3.miss === 3,
        'parking: other hours give another price — the same driver waits, nothing shows the hours looked for',
      );
      await H.until(() => window.__tunable.state().scene?.settled);
      await H.typeNumber(hours(a2.item.y));
      await H.pull();
      await H.until(() => window.__tunable.state().scene?.kind === 'once');
      await H.until(() => window.__tunable.state().scene?.settled);
      const o = await H.scene();
      await H.shot('parking — the one-launch ticket');
      await H.typeNumber(hours(o.item.y));
      await H.pull();
    },
  },
};
