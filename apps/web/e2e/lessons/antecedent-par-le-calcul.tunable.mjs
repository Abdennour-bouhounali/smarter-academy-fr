// The places of `antecedent-par-le-calcul` in « Le monde réglable » (kinds `blackbox`, `solve`, `gate`), played BY HAND by
// `e2e/tunable-world.mjs`. The walk computes every number itself (p = 6x − 4, m = 6x + 5, f = 3x − 5, v = 3x + 4,
// j = 6x + 1 and the products' factors — written again here, never read from the lesson's answers); in each place it
// does something WRONG first (a twin machine that differs, the undo pieces in the wrong order, a number that does not
// give 0, a till off by one; at the climbing wall the equation « x = 41 », then x = 7, then a line his own x
// contradicts), then the right thing, through the mouse (a drag, a click, the plates' buttons) and the
// keyboard (← → choose a handle, ↑ ↓ change it, digits typed). THE STAMP of a judged goal (a ticket with « un
// antécédent » or « aucun », a reading « exacte » or « approchée »): the other button first, then what the world shows.
import { warmupWalk } from '../lib/tunableWarmup.mjs';

const v = (x) => 3 * x + 4;
const m = (x) => 6 * x + 5;
const back = (y) => (y - 5) / 6; // m undone
const fBack = (y) => (y + 5) / 3; // f(x) = 3x − 5 undone
const j = (x) => 6 * x + 1;
const r2 = (x) => Math.round(x * 100) / 100;

/** The scene's goal changed (or the place is won). */
const goalPast = (H, goal) =>
  H.until((g) => {
    const s = window.__tunable.state();
    return s.card != null || s.scene?.goal !== g;
  }, goal);

/** Lays the undo pieces `ids` (in the order the ticket meets them) by clicking the tray's chips. */
async function lay(H, ids) {
  for (const id of ids) await H.click(`[data-bb-chip="${id}"]`);
}

/** Sets HIS till to `y` (euros, to the cent) by typing its cents. */
async function typeTill(H, y) {
  await H.press('Backspace', 6);
  for (const d of String(Math.round(y * 100))) await H.press(d);
}

/** HIS stamp: the button that is what the world will show (`right`), or the other one. */
async function stamp(H, right = true) {
  const s = await H.scene();
  const ids = { back: ['yes', 'none'], read: ['exact', 'near'] }[s.kind];
  await H.click(`[data-bb-judge="${right ? s.truth : ids.find((id) => id !== s.truth)}"]`);
}
/** The centre of a thing on the page. */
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
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 6 });
  const held = await page.evaluate(() => Boolean(document.querySelector('[data-fl-held]')));
  w.check(held, `${label}: what he holds is drawn in his hand`);
  await page.mouse.move(b.x, b.y, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(300);
}
/** A typed line of HIS sheet: clicked, emptied, typed (a comma as « , »). */
async function typeLine(H, i, text) {
  await H.click(`[data-sv-field="${i}"]`);
  await H.press('Backspace', 6);
  for (const k of text.replace('.', ',')) await H.press(k);
}
const leverReady = (H) => H.page.evaluate(() => !document.querySelector('[data-tw-lever]').disabled);

/** Moves the focused handle from `from` to `to`, one ↑ ↓ per step. */
const stepTo = (H, from, to) => H.press(to > from ? 'ArrowUp' : 'ArrowDown', Math.abs(to - from));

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
  // « Ton exemple » of each lesson window: his LAST launch in the place
  examples: {
    arcade: /42 \\div 6 = 7/,
    escalade: /x = (23|17|21)/,
    arrets: /k\(x\) = /,
    velo: /v\((4\{,\}6|6\{,\}2|3\{,\}7|5\{,\}4)\)/,
  },
  places: {
    // the prerequisite test: a wrong lane first, then the report and its link to the lesson to revise
    echauffement: warmupWalk({ link: /^\/courses\/college\/(3e|4e)\/[a-z_]+\/[a-z0-9-]+$/ }),

    async arcade(H) {
      let s = await H.scene();
      H.w.check(s.kind === 'box' && s.shut, 'arcade: the machine is behind its shutters');
      // two probes: ↑ sets the number sent, Entrée sends it; nothing shows the ticket before the launch
      await H.press('ArrowUp');
      s = await H.scene();
      const before = await H.state();
      H.w.check(
        !before.formula.includes('14') && !before.formula.includes('\\times'),
        'arcade: no calculation before the probe',
      );
      await H.press('Enter');
      await H.page.waitForTimeout(900);
      await H.shot('arcade — a probe behind the shutters', { now: true });
      await H.idle();
      await H.page.waitForTimeout(600);
      await H.press('ArrowUp');
      await H.pull();
      // HIS twin, wrong on purpose: × 6 dragged, then + 2 clicked
      await H.dragTo('[data-bb-chip="times"]', '[data-bb-slot="0"]');
      for (let i = 0; i < 4; i += 1) await H.click('[data-lab-step="a0+"]');
      await H.click('[data-bb-chip="plus"]');
      s = await H.scene();
      H.w.check(
        JSON.stringify(s.slots) === JSON.stringify(['times:6', 'plus:2']),
        `arcade: his twin × 6 then + 2 (${s.slots})`,
      );
      await H.shot('arcade — his twin machine');
      await H.pull();
      s = await H.scene();
      H.w.check(s.miss >= 1 && s.shut, 'arcade: the pairs differ — the shutters stay down');
      H.w.check(
        s.pairs.some((p) => p.real !== p.his),
        'arcade: a pair that differs keeps its two tickets',
      );
      await H.shot('arcade — the pairs that differ');
      // the right twin: + becomes −, 2 becomes 4
      await H.click('[data-bb-kind="1"]');
      await H.click('[data-lab-step="a1+"]');
      await H.click('[data-lab-step="a1+"]');
      s = await H.scene();
      H.w.check(JSON.stringify(s.slots) === JSON.stringify(['times:6', 'minus:4']), `arcade: his twin × 6 then − 4`);
      await H.click('[data-bb-mode="crowd"]');
      await H.press('Enter');
      await H.until(() => window.__tunable.state().scene?.shut === false, null, 30000);
      await H.shot('arcade — the shutters lift', { now: true });
      await goalPast(H, 0);
      // the way back: first the pieces in the WRONG order (÷ 6 met first)
      s = await H.scene();
      H.w.check(s.kind === 'back' && s.target === 32, 'arcade: a player brings back a ticket of 32 €');
      await lay(H, ['div:6', 'plus:4']);
      H.w.check(
        JSON.stringify((await H.scene()).pieces) === JSON.stringify(['div:6', 'plus:4']),
        'arcade: his pieces laid',
      );
      const pre = await H.state();
      H.w.check(
        !/= 6\$|\b6 parties/.test(pre.formula + pre.say),
        'arcade: before the launch nothing shows the number of games',
      );
      await H.shot('arcade — his way back, before the launch');
      await H.press('Enter');
      await H.page.waitForTimeout(2200);
      await H.shot('arcade — the ticket walks back', { now: true });
      await H.idle();
      s = await H.scene();
      H.w.check(s.miss >= 2 && s.target === 32, 'arcade: his number does not give 32 back — the player comes again');
      const words = (await H.page.locator('[data-tw-words]').allInnerTexts()).join(' ');
      H.w.check(words.length > 0, 'arcade: the strip wrote the equation from HIS pieces');
      // the right order, by the keyboard: ↑ on each slot until the piece comes
      await H.click('[data-bb-empty="0"]');
      await H.click('[data-bb-empty="1"]');
      s = await H.scene();
      if (s.handle !== 's0') await H.press('ArrowLeft');
      await H.press('ArrowUp', s.tray.indexOf('plus:4') + 1);
      await H.press('ArrowRight');
      await H.press('ArrowUp', s.tray.indexOf('div:6') + 1);
      s = await H.scene();
      H.w.check(
        JSON.stringify(s.pieces) === JSON.stringify(['plus:4', 'div:6']),
        `arcade: + 4 then ÷ 6 with ← → ↑ (${s.pieces})`,
      );
      await H.pull();
      s = await H.scene();
      H.w.check(s.kind === 'back' && s.target === 50, 'arcade: served — the next player brings 50 €');
      await lay(H, ['plus:4', 'div:6']);
      await H.pull();
      await goalPast(H, 1);
      // A TICKET WITH NO ANTECEDENT: 27 + 4 = 31, 31 ÷ 6 is no number of parties — stopped at the entrance
      s = await H.scene();
      H.w.check(s.kind === 'back' && s.target === 27 && !s.judged, 'arcade: a ticket of 27 €, no stamp yet');
      H.w.check(
        (await H.page.locator('[data-bb-entry="open"]').innerText()).includes('nombres entiers'),
        'arcade: the machine says at its entrance that it takes whole numbers',
      );
      await lay(H, ['plus:4', 'div:6']);
      await H.press('Enter');
      await H.until(() => window.__tunable.state().scene?.refused === true, null, 30000);
      await H.page.waitForTimeout(1700);
      const stop = await H.state();
      H.w.check(
        (await H.page.$('[data-bb-entry="stop"]')) != null && (await H.page.locator('[data-bb-ticket]').count()) === 0,
        'arcade: 31/6 is stopped at the entrance — the machine prints no ticket',
      );
      H.w.check(
        /pas un nombre entier de parties/.test(stop.say) && /pas d’antécédent/.test(stop.say),
        `arcade: the world names it — « ${stop.say.slice(-60)} »`,
      );
      await H.shot('arcade — a ticket no number of parties gives', { now: true });
      await goalPast(H, 2);
      // THE STAMP: his opinion before the launch. The other button first, with the right pieces
      s = await H.scene();
      H.w.check(s.judged && s.judge == null && s.target === 44, 'arcade: a ticket of 44 € to stamp, no button chosen');
      H.w.check((await H.page.locator('[data-bb-judge]').count()) === 2, 'arcade: the stamp has two buttons');
      await lay(H, ['plus:4', 'div:6']);
      H.w.check(!(await leverReady(H)), 'arcade: no launch before he has stamped the ticket');
      await stamp(H, false);
      H.w.check((await H.scene()).judge === 'none' && (await leverReady(H)), 'arcade: « aucun antécédent » chosen');
      await H.shot('arcade — his stamp, before the launch');
      const misses = (await H.scene()).miss;
      await H.pull();
      s = await H.scene();
      const told = (await H.state()).say;
      H.w.check(
        s.miss === misses + 1 && s.target !== 44,
        'arcade: his stamp was not the world’s — ANOTHER ticket comes',
      );
      H.w.check(
        /Tu annonçais/.test(told) && !/un antécédent\u00a0»/.test(told.replace('aucun antécédent', '')),
        `arcade: Zéro says what is wrong with HIS stamp (« ${told.slice(0, 70)}… »)`,
      );
      H.w.check(s.judge == null, 'arcade: the new ticket’s stamp is blank again');
      for (let guard = 0; guard < 6; guard += 1) {
        s = await H.scene();
        if (s.goal !== 3 || (await H.state()).card) break;
        await lay(H, ['plus:4', 'div:6']);
        // by the keyboard once: → reaches the stamp, ↑ ↓ choose
        if (guard === 0) {
          for (let n = 0; n < 3 && (await H.scene()).handle !== 'judge'; n += 1) await H.press('ArrowRight');
          H.w.check((await H.scene()).handle === 'judge', 'arcade: → reaches the stamp');
          await H.press('ArrowUp');
          if ((await H.scene()).judge !== s.truth) await H.press('ArrowDown');
          H.w.check((await H.scene()).judge === s.truth, `arcade: « ${s.truth} » chosen with ↑ ↓ for ${s.target} €`);
        } else await stamp(H);
        await H.pull();
      }
    },

    async escalade(H) {
      const { page, w } = H;
      let s = await H.scene();
      w.check(
        s.kind === 'solve' && s.name === 'm' && s.target === 41 && !s.holes.in && s.lines.join('') === '',
        'escalade: a ticket of 41 €, a blank sheet',
      );
      w.check(
        (await page.locator('[data-sv-sheet] [data-sv-row]').count()) === 2,
        'escalade: one typed line per step undone (6x = …, x = …)',
      );
      // —— WRONG FIRST: the equation « x = 41 », laid by the mouse ——
      await carry(H, await centre(H, '[data-sv-chip="x"]'), await centre(H, '[data-sv-hole="in"]'), 'escalade: x');
      await carry(
        H,
        await centre(H, '[data-sv-chip="ticket"]'),
        await centre(H, '[data-sv-hole="out"]'),
        'escalade: the ticket',
      );
      await typeLine(H, 1, '41');
      await typeLine(H, 2, '41');
      w.check(
        /tape le nombre/.test(await page.locator('[data-sv-hint]').innerText()),
        'escalade: a typed line in focus says « ⌨ tape le nombre »',
      );
      s = await H.scene();
      w.check(s.holes.in === 'x' && s.holes.out === 'ticket' && s.ready, 'escalade: his sheet says x = 41, ready');
      const pre = await H.state();
      w.check(!/= 6\$|\b36\b/.test(pre.formula + pre.say), 'escalade: before the launch nothing shows the antecedent');
      await H.shot('escalade — the equation x = 41, before the launch');
      await H.pull();
      s = await H.scene();
      const said1 = (await H.state()).say;
      console.log(`escalade, the world on « x = 41 »: « ${said1} »`);
      w.check(s.miss === 1 && s.target === 41, 'escalade: a miss — the SAME ticket stays');
      w.check(s.holes.in === 'x' && s.lines.join('|') === '41|41', 'escalade: his sheet keeps what he wrote');
      w.check(
        JSON.stringify(s.flow) === JSON.stringify([41, 6 * 41, m(41)]),
        `escalade: his 41 went through the gates (${s.flow})`,
      );
      w.check(
        /Ton équation dit \$x = 41\$/.test(said1) && said1.includes(`$${m(41)}$`),
        'escalade: the world says what x = 41 gave',
      );
      await H.shot('escalade — after x = 41');
      // —— the expression carried onto the x: the equation is now 6x + 5 = 41 ——
      await carry(
        H,
        await centre(H, '[data-sv-chip="expr"]'),
        await centre(H, '[data-sv-hole="in"]'),
        'escalade: 6x + 5',
      );
      s = await H.scene();
      w.check(s.holes.in === 'expr' && s.holes.out === 'ticket', 'escalade: 6x + 5 = 41 laid');
      // —— a WRONG NUMBER typed: x = 7 ——
      await typeLine(H, 1, String(6 * 7));
      await typeLine(H, 2, '7');
      await H.shot('escalade — x = 7 typed, before the launch');
      await H.pull();
      s = await H.scene();
      const said2 = (await H.state()).say;
      console.log(`escalade, the world on x = 7: « ${said2} »`);
      w.check(s.miss === 2 && s.target === 41, 'escalade: x = 7 — a miss, the same ticket');
      w.check(
        /Tu trouves \$x = 7\$/.test(said2) && said2.includes(`$${m(7)}$`) && !/x = 6\$|\$6\$/.test(said2),
        'escalade: the world says what 7 printed — never the antecedent',
      );
      await H.shot('escalade — after x = 7');
      // —— the right x, a middle line that disagrees, by the KEYS: ← → walk, digits, ⌫ ——
      for (let g = 0; g < 4 && (await H.scene()).focus !== 2; g += 1) await H.press('ArrowRight');
      await H.press('Backspace', 6);
      await H.press(String(back(41)));
      await H.press('ArrowLeft');
      await H.press('Backspace', 6);
      for (const d of String(41 - 5 - 1)) await H.press(d);
      s = await H.scene();
      w.check(s.lines.join('|') === `${41 - 5 - 1}|${back(41)}`, `escalade: lines typed by the keys (${s.lines})`);
      await H.pull();
      const said3 = (await H.state()).say;
      console.log(`escalade, the world on a middle line: « ${said3} »`);
      w.check((await H.scene()).miss === 3, 'escalade: a middle line his own x contradicts — a miss');
      w.check(/ta ligne dit/.test(said3), 'escalade: the world names HIS line');
      // ↑ on the line: one more
      await H.press('ArrowUp');
      w.check((await H.scene()).lines[0] === String(41 - 5), 'escalade: ↑ adds one to the line');
      await H.pull();
      s = await H.scene();
      w.check(s.target === 20 && s.miss === 3, 'escalade: served — the next ticket, 20 €');
      // —— 20 €: ALL by the keys, the comma typed ——
      await H.press('ArrowUp');
      s = await H.scene();
      w.check(s.holes.in === 'expr' && s.holes.out === 'ticket', 'escalade: ↑ lays 6x + 5 = 20');
      await H.press('ArrowRight');
      for (const d of String(20 - 5)) await H.press(d);
      await H.press('ArrowRight');
      for (const k of String(back(20)).replace('.', ',')) await H.press(k);
      s = await H.scene();
      w.check(s.lines.join('|') === '15|2,5', `escalade: 2,5 typed with the comma (${s.lines})`);
      await H.pull();
      await goalPast(H, 0);
      // —— f(x) = 3x − 5, by its formula only ——
      s = await H.scene();
      w.check(s.formula && s.name === 'f' && s.target === 16, 'escalade: f is given ONLY by its formula, 16 asked');
      await H.shot('escalade — a function given by its formula');
      await carry(
        H,
        await centre(H, '[data-sv-chip="ticket"]'),
        await centre(H, '[data-sv-hole="in"]'),
        'escalade: 16',
      );
      await carry(
        H,
        await centre(H, '[data-sv-chip="expr"]'),
        await centre(H, '[data-sv-hole="out"]'),
        'escalade: 3x − 5',
      );
      // a chip moved from one hole to the other: the two swap
      await carry(
        H,
        await centre(H, '[data-sv-hole="in"]'),
        await centre(H, '[data-sv-hole="out"]'),
        'escalade: 16 moved',
      );
      s = await H.scene();
      w.check(
        s.holes.in === 'expr' && s.holes.out === 'ticket',
        'escalade: a chip moved into the other hole swaps them',
      );
      await typeLine(H, 1, String(16 + 5));
      await typeLine(H, 2, String(fBack(16)));
      await H.pull();
      s = await H.scene();
      w.check(s.goal === 1 && s.target === 31, 'escalade: then « résous 3x − 5 = 31 »');
      await H.press('ArrowUp');
      await H.press('ArrowRight');
      for (const d of String(31 + 5)) await H.press(d);
      await H.press('ArrowRight');
      for (const d of String(fBack(31))) await H.press(d);
      await H.shot('escalade — the equation 3x − 5 = 31, before the launch');
      await H.pull();
      await goalPast(H, 1);
      // —— ONE launch ——
      s = await H.scene();
      w.check(s.once && (await H.state()).battery?.cells === 1, 'escalade: ONE launch for the big ticket');
      await carry(
        H,
        await centre(H, '[data-sv-chip="expr"]'),
        await centre(H, '[data-sv-hole="in"]'),
        'escalade: 6x + 5',
      );
      await carry(
        H,
        await centre(H, '[data-sv-chip="ticket"]'),
        await centre(H, '[data-sv-hole="out"]'),
        'escalade: the ticket',
      );
      await typeLine(H, 1, String(s.target - 5));
      await typeLine(H, 2, String(back(s.target)));
      await H.shot('escalade — the one-launch ticket');
      await H.theme();
      await H.shot('escalade — the one-launch ticket (dark)');
      await H.theme();
      await H.press('Enter');
    },

    async arrets(H) {
      let s = await H.scene();
      H.w.check(s.kind === 'zero' && JSON.stringify(s.zeros) === '[-4,3]', 'arrets: h has two antecedents of 0');
      // a number that does not give 0 first
      await H.press('ArrowUp');
      await H.pull();
      s = await H.scene();
      H.w.check(s.found.length === 0, 'arrets: 1 gives no 0 — the gate stays shut');
      await H.click('[data-lab-step="x+"]');
      await H.click('[data-lab-step="x+"]');
      H.w.check((await H.scene()).x === 3, 'arrets: 3 set with the badge’s buttons');
      await H.pull();
      H.w.check(JSON.stringify((await H.scene()).found) === '[3]', 'arrets: 3 opens the gate');
      await H.shot('arrets — the gate opens');
      await stepTo(H, 3, -4);
      await H.pull();
      await goalPast(H, 0);
      s = await H.scene();
      for (const z of s.zeros) {
        await stepTo(H, (await H.scene()).x, z);
        await H.pull();
      }
      await goalPast(H, 1);
      s = await H.scene();
      H.w.check(s.once && (await H.state()).battery?.cells === 1, 'arrets: ONE launch, two numbers');
      const [a, b] = s.factors.map(([p, q]) => -q / p);
      await stepTo(H, s.a, a);
      await H.press('ArrowRight');
      await stepTo(H, s.b, b);
      s = await H.scene();
      H.w.check(s.a === a && s.b === b, `arrets: ${a} and ${b} set with ← → ↑ ↓`);
      await H.shot('arrets — the one-launch pair');
      await H.press('Enter');
    },

    async velo(H) {
      let s = await H.scene();
      H.w.check(s.kind === 'read' && s.fresh, 'velo: a reading, the till waits for his price');
      // a till off by one euro first
      await typeTill(H, v(s.read) + 1);
      await H.press('Enter');
      await H.page.waitForTimeout(2600);
      await H.shot('velo — his till beside the machine’s ticket', { now: true });
      await H.idle();
      H.w.check((await H.scene()).miss >= 1, 'velo: his price counted as a miss, another reading comes');
      for (let guard = 0; guard < 6; guard += 1) {
        s = await H.scene();
        if (s.goal !== 0 || s.kind !== 'read') break;
        await typeTill(H, r2(v(s.read)));
        H.w.check((await H.scene()).till === r2(v(s.read)), `velo: ${r2(v(s.read))} € typed`);
        await H.pull();
      }
      await goalPast(H, 0);
      s = await H.scene();
      // the juice: with the till's buttons this time
      const want = r2(j(s.read));
      await H.click('[data-bb-till="1"]');
      while ((await H.scene()).till + 1 <= want) await H.click('[data-bb-till="1"]');
      while (r2((await H.scene()).till + 0.1) <= want) await H.click('[data-bb-till="0.1"]');
      H.w.check((await H.scene()).till === want, `velo: ${want} € with the till’s buttons`);
      // THE STAMP: he says himself whether the reading is exact. The other button first (his price is right)
      H.w.check(s.judged && !(await leverReady(H)), 'velo: the juice reading waits for his stamp');
      await stamp(H, false);
      await H.shot('velo — his stamp on the reading, before the launch');
      const missed = (await H.scene()).miss;
      await H.pull();
      const told = (await H.state()).say;
      H.w.check((await H.scene()).miss === missed + 1, 'velo: a right price with the other stamp is a miss');
      H.w.check(/Tu annonçais/.test(told), `velo: Zéro says what is wrong with HIS stamp (« ${told.slice(0, 80)}… »)`);
      for (let guard = 0; guard < 5; guard += 1) {
        s = await H.scene();
        if (s.goal !== 1) break;
        await typeTill(H, r2(j(s.read)));
        await stamp(H);
        await H.pull();
      }
      await goalPast(H, 1);
      s = await H.scene();
      // RESULTS SOLVED by others (6x + 1 = b), checked like a reading: no undo pieces here
      H.w.check(
        s.kind === 'read' && s.judged && s.read === 2.5 && (await H.page.locator('[data-bb-chip]').count()) === 0,
        'velo: a result someone solved (2,5 L), to check and stamp — no undo piece on screen',
      );
      // a RESULT, not a reading: no curve, no « environ », the stamp in the masculine
      {
        const card =
          (await H.page
            .locator('[data-bb-solved]')
            .first()
            .textContent()
            .catch(() => '')) || '';
        const stampText =
          (await H.page
            .locator('.bb-stamp')
            .first()
            .textContent()
            .catch(() => '')) || '';
        H.w.check(
          /Trouvé par le calcul/.test(card) &&
            !/courbe|environ/.test(card) &&
            (await H.page.locator('.bb-read svg').count()) === 0,
          `velo: the solved result's card says where it comes from, no curve (« ${card.trim()} »)`,
        );
        H.w.check(
          /Le résultat est/.test(stampText) && /approché/.test(stampText) && !/lecture|approchée/.test(stampText),
          `velo: the stamp asks about a RESULT (« ${stampText.trim().slice(0, 60)} »)`,
        );
      }
      // a wrong try first: his till right (j computed here), the other stamp
      await typeTill(H, r2(j(s.read)));
      await stamp(H, false);
      await H.shot('velo — a solved result, his stamp before the launch');
      const before = (await H.scene()).miss;
      await H.pull();
      const toldSolved = (await H.state()).say;
      console.log(`velo, the world on the other stamp for a solved result: « ${toldSolved} »`);
      H.w.check((await H.scene()).miss === before + 1, 'velo: the other stamp on a solved result is a miss');
      H.w.check(
        /Tu annonçais «\u00a0approché\u00a0»/.test(toldSolved) && !/courbe|lecture/.test(toldSolved),
        'velo: Zéro says what is wrong with HIS stamp, about the machine only (no curve, no reading)',
      );
      await H.shot('velo — after the other stamp on a solved result');
      await H.theme();
      await H.shot('velo — after the other stamp on a solved result (dark)');
      await H.theme();
      for (let guard = 0; guard < 5; guard += 1) {
        s = await H.scene();
        if (s.goal !== 2) break;
        await typeTill(H, r2(j(s.read)));
        await stamp(H);
        H.w.check(
          (await H.scene()).judge === (r2(j(s.read)) === s.readTarget ? 'exact' : 'near'),
          `velo: ${s.read} L for ${s.readTarget} € stamped from the calculation (${r2(j(s.read))} €)`,
        );
        await H.pull();
      }
      await goalPast(H, 2);
      s = await H.scene();
      H.w.check(s.once && (await H.state()).battery?.cells === 1, 'velo: ONE launch for this reading');
      await typeTill(H, r2(v(s.read)));
      await stamp(H);
      await H.shot('velo — the one-launch reading');
      await H.press('Enter');
    },
  },
};
