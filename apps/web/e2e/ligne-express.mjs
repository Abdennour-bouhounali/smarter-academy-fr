// THE WALK OF « LIGNE EXPRESS » (GAME_WORLD.md « Ligne Express »): the whole evening of `fonction-lineaire`, played on
// a running vite of this tree, the API doubled in the browser (lib/walk.mjs). Each screen is checked (nothing scrolls,
// nothing is cut, no text under 12 px, no raw formula) and photographed. The walk goes wrong once in each place on
// purpose and checks the world never shows the right answer after a wrong one; it plays the free play of each place
// (one charger, three rides and the ruler, the line he drags, the scale he sets), the speed on a ride (→ / ←), the
// « 📘 » fiche, the brevet copies (a wrong hole is marked, never filled in); it checks the frame fills the window's
// width and that Zéro's card never covers a control. The two tests (check-up, last round) are a platform run: no speed
// control, a jump, obstacles on the road, and the world WAITS for his answer (owner, 2026-12-06: no clock); the end
// card's four windows fit. A ride is pure play, nothing to solve (owner, 2026-12-08: « remove the questions from the fun
// game between the stages »). The owner's eight decisions (2026-12-07): the bike's colour chosen on the
// title card; the music in the places only, lower under the fiche and the copies; ✕ opens a pause whose « tests sans
// obstacles » is off by default (then on for the last round); an answer after opening the fiche is « aidée »; a
// « Rebond » after a miss; the convoy is a relay; at least one star. Then `?monde=randonnee` opens no former world.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/ligne-express.mjs <outDir>          (1366×768)
//   E2E_SIZE=1920x900 E2E_BASE=… node apps/web/e2e/ligne-express.mjs <outDir>            (a wide window)
import { createWalk, lessonUrl, SIZE } from './lib/walk.mjs';

const LESSON = 'fonction-lineaire';
const CHAPTER = 'organisation_gestion_donnees_fonctions';
const w = createWalk('ligne-express');

await w.run(async () => {
  const UID = 9562;
  const SLOT = `u_${UID}_smarter_world_${LESSON}@ligne-express`;
  const { page } = await w.student({ uid: UID, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-lx-say-text]').innerText();
  const click = (sel) => page.locator(sel).first().click();
  const type = (id, v) => page.locator(`[data-lx-input="${id}"]`).fill(String(v));
  const btn = (id) => click(`[data-lx-btn="${id}"]`);
  const nums = (s) => (s.replace(/[\s  ](?=\d{3}\b)/g, '').match(/\d+/g) ?? []).map(Number);
  const labelNums = async (id) => nums(await page.locator(`[data-lx-field="${id}"] .lx-field__label`).innerText());
  const centre = async (sel) => {
    const b = await page.locator(sel).first().boundingBox();
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  const drag = async (sel, [px, py]) => {
    const [x, y] = await centre(sel);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(px, py, { steps: 10 });
    await page.mouse.up();
  };
  const centres = (sel) =>
    page.locator(sel).evaluateAll((ds) =>
      ds.map((d) => {
        const r = d.getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      }),
    );
  // owner, 2026-12-06: Zéro's card hid the « Placer le point » button — it must never cover a control again
  const noCover = async (where) => {
    const hit = await page.evaluate(() => {
      const say = document.querySelector('[data-lx-say]');
      if (!say?.classList.contains('is-on')) return [];
      const s = say.getBoundingClientRect();
      return [...document.querySelectorAll('.lx-dock button, .lx-dock input, .lx-copy button, .lx-copy input')]
        .filter((n) => n.offsetParent && !n.hidden)
        .map((n) => n.getBoundingClientRect())
        .filter((r) => r.width && !(r.right <= s.left || r.left >= s.right || r.bottom <= s.top || r.top >= s.bottom))
        .map((r) => `${Math.round(r.left)},${Math.round(r.top)}`);
    });
    w.check(hit.length === 0, `${where}: Zéro's card covers no control${hit.length ? ` (${hit.join(' ')})` : ''}`);
  };
  /** The brevet copy: first a wrong number on purpose (marked, never replaced), then the right fill. */
  const copy = async (where, shotName) => {
    await page.waitForSelector('[data-lx-copy]');
    await page.waitForTimeout(400);
    w.check(await page.evaluate(() => window.__lx.state().ducked), `${where}: the music is lower under the copy`);
    const right = await page.evaluate(() => window.__lx.holes());
    w.check(right.length >= 3, `${where}: the copy has holes to fill (${right.length})`);
    const fill = async (wrong) => {
      const inputs = page.locator('[data-lx-copy] [data-lx-hole]');
      let k = 0;
      for (const r of right) {
        if (/^[\d,.]+$/.test(r)) {
          const v = wrong && k === 0 ? String(Number(r.replace(',', '.')) + 1) : r;
          await inputs.nth(k).fill(v);
          k += 1;
        } else {
          await page.evaluate((word) => {
            const b = [...document.querySelectorAll('[data-lx-copy] [data-lx-word]')].find(
              (x) => x.dataset.lxWord === word,
            );
            b?.click();
          }, r);
        }
      }
    };
    await fill(true);
    await btn('copy-check');
    await page.waitForTimeout(300);
    const wrongValue = await page.locator('[data-lx-copy] [data-lx-hole]').first().inputValue();
    w.check((await page.locator('[data-lx-copy] .is-no').count()) >= 1, `${where}: a wrong hole of the copy is marked`);
    w.check(
      wrongValue !== right.find((r) => /^[\d,.]+$/.test(r)),
      `${where}: the wrong hole keeps HIS number (the right one is not filled in)`,
    );
    await w.shot(page, shotName);
    await noCover(where);
    await fill(false);
    await btn('copy-check');
  };
  /** A test's question: three parcels fly in and travel with him; he clicks one (Zéro rides under it and jumps). */
  const parcelsReady = (n) =>
    until(
      (k) =>
        window.__lx.run()?.phase === 'choose' &&
        document.querySelectorAll('.lx-parcel.is-ready').length === 3 &&
        // the counter's « / » is held by no-break spaces (« 1 / 8 », 2026-12-09: counters unbreakable)
        new RegExp(`(^|\\D)${k}\\s/`).test(document.querySelector('[data-lx-ask]').innerText),
      n,
    );
  const catchParcel = async (k) => {
    // the parcels float on their balloons: never « stable » for the locator, a real click all the same
    await page.locator(`[data-lx-parcel="${k}"]`).click({ force: true });
    await until((i) => document.querySelector(`[data-lx-parcel="${i}"]`)?.classList.contains('is-caught'), k, 10000);
  };
  const totalOf = async () => Number((await page.locator('[data-lx-ask]').innerText()).match(/\/\s*(\d+)/)?.[1]);
  // Zéro's card never covers a parcel still in play
  const noCoverRun = async (where) => {
    const hit = await page.evaluate(() => {
      const say = document.querySelector('[data-lx-say]');
      if (!say?.classList.contains('is-on')) return 0;
      const s = say.getBoundingClientRect();
      return [...document.querySelectorAll('.lx-parcel:not(.is-dropped) .lx-parcel__box')]
        .map((n) => n.getBoundingClientRect())
        .filter((r) => !(r.right <= s.left || r.left >= s.right || r.bottom <= s.top || r.top >= s.bottom)).length;
    });
    w.check(hit === 0, `${where}: Zéro's card covers no parcel and no button`);
  };
  const windowOf = async (key, shotName) => {
    await page.waitForSelector(`[data-lx-window="${key}"]`, { timeout: 10000 });
    w.check(
      (await page.locator('[data-lx-lab] [data-kb-scene] [data-drag]').count()) >= 1,
      `window ${key}: its live lab answers the hand`,
    );
    w.check(
      (await page.locator('[data-lx-answer][hidden]').count()) === 1,
      `window ${key}: the model copy waits to be asked`,
    );
    // owner, 2026-12-07: the window's idea is read by itself; its brevet reading (it says the answer) waits in the copy
    const v = await page.evaluate(() => window.__lx.voice());
    w.check(v.asked[0] === `win-${key}-idea`, `window ${key}: Zéro reads its idea by itself (${v.asked.join(',')})`);
    w.check(
      (await page.locator('[data-lx-answer][hidden] [data-lx-play="exam"]').count()) === 1 &&
        (await page.locator('[data-lx-play]:visible').count()) === 3,
      `window ${key}: ▶ on the idea, the method, the trap — the brevet one only inside the hidden copy`,
    );
    if (shotName) {
      // owner, 2026-12-07: the block being read shows ⏸ and its words light up; when it ends the next ▶ glows
      await until(() => window.__lx.voice().state === 'speaking', null, 8000);
      w.check(
        (await page.locator('[data-lx-play="idea"].is-playing').count()) === 1,
        `window ${key}: the idea's button is ⏸ while it is read`,
      );
      await until(() => window.__lx.voice().now !== null, null, 5000);
      const lit = await page.evaluate(
        () => document.querySelector('[data-lx-read] .lx-w.is-now')?.closest('[data-lx-read]')?.dataset.lxRead,
      );
      w.check(lit === `win-${key}-idea`, `window ${key}: the idea's words light up as they are said (${lit})`);
      await until(() => window.__lx.voice().state === 'idle', null, 30000);
      w.check(
        (await page.locator('[data-lx-play="method"].is-next').count()) === 1,
        `window ${key}: once the idea is read, the method's ▶ glows`,
      );
      // it pulses (it grows and shrinks): never « stable » for the locator, a real click all the same
      await page.locator('[data-lx-play="method"]').click({ force: true });
      await until(() => window.__lx.voice().state === 'speaking', null, 8000);
      w.check(
        (await page.locator('[data-lx-play="method"].is-playing').count()) === 1 &&
          (await page.locator('.lx-play.is-next').count()) === 0,
        `window ${key}: ▶ of the method reads it, its button turns ⏸, the glow goes`,
      );
      await w.shot(page, `${shotName}-reading`);
      await click('[data-lx-play="method"]');
      w.check(
        (await page.evaluate(() => window.__lx.voice().state)) === 'paused' &&
          (await page.locator('[data-lx-play="method"].is-paused').count()) === 1,
        `window ${key}: ⏸ on the method pauses it`,
      );
      await click('[data-lx-model]');
      await click('[data-lx-play="exam"]');
      const e = await page.evaluate(() => window.__lx.voice());
      w.check(e.asked[0] === `win-${key}-exam`, `window ${key}: the copy's ▶ reads the brevet answer`);
      await w.shot(page, shotName);
    }
    await btn('understood');
    w.check(
      !(await page.evaluate(() => window.__lx.voice().seq.some((id) => id.startsWith('win-')))),
      `window ${key}: its reading stops when the window closes`,
    );
  };
  /** A ride: pure play (owner, 2026-12-08) — no red light, nothing to type; the arrival sign counts his haul. */
  // 2026-12-07 (game feel): the evening passes — one hour per stop, in the order of the round
  const STOPS = ['check', 'borne', 'gps', 'convoi', 'crepe', 'depot', 'rush'];
  /** A place done: its order slip, stamped in the round's book; « En route » starts the next ride. */
  const deliverGo = async (from) => {
    const n = STOPS.indexOf(from);
    await page.waitForSelector('[data-lx-card="delivered"]', { timeout: 10000 });
    const before = await page.evaluate(() => window.__lx.state().bolts);
    w.check(
      (await page.locator('[data-lx-order].is-done').count()) === n &&
        (await page.locator(`[data-lx-order="${from}"].is-new b`).innerText()) === 'LIVRÉ',
      `delivery ${from}: order ${n} / 4 is stamped « LIVRÉ » in the round's book`,
    );
    w.check(
      (await page.locator('[data-lx-card="delivered"] h2').innerText()).trim().length > 3,
      `delivery ${from}: the slip says what he delivered`,
    );
    await page.waitForTimeout(900);
    const after = await page.evaluate(() => window.__lx.state());
    w.check(after.bolts === before + 5, `delivery ${from}: the client's tip, +5 ⚡ (${before} → ${after.bolts})`);
    w.check(after.orders.includes(from), `delivery ${from}: kept in the save`);
    if (from === 'borne') await w.shot(page, '13b-delivered');
    if (from === 'crepe') {
      w.check(after.badges.includes('livreur'), 'delivery: four orders delivered, the badge « Tournée complète »');
      await w.shot(page, '28b-delivered-all');
    }
    await btn('deliver-go');
    await until(() => window.__lx.scene() === 'ride', null, 10000);
  };
  const rideTo = async (id) => {
    // the depot delivers nothing: its last button rides on to the last round
    if (id === 'rush') {
      await btn('depot-done');
      await until(() => window.__lx.scene() === 'ride', null, 10000);
    } else if (id !== 'borne') await deliverGo(STOPS[STOPS.indexOf(id) - 1]);
    let sawCalc = false;
    let sign = null;
    const plan = await page.evaluate(() => window.__lx.ride());
    w.check(
      plan?.planned > 20 && plan.worth >= 14,
      `ride to ${id}: a designed road (${plan?.planned} things, worth ${plan?.worth} ⚡)`,
    );
    const end = Date.now() + 120000;
    while (Date.now() < end) {
      const at = await page.evaluate(() => ({
        s: window.__lx.scene(),
        sign: document.querySelector('[data-lx-arrive]')?.textContent ?? null,
        land: window.__lx.land(),
      }));
      if (at.sign && at.land !== null) sign = at.sign;
      if (at.s === id) {
        w.check(!sawCalc, `ride to ${id}: no red light, nothing to type on the road (pure play)`);
        w.check(
          // the haul's « / » is held by no-break spaces (« ⚡ 37 / 55 », 2026-12-09: counters unbreakable)
          /⚡\s\d+\s\/\s\d+/.test(sign ?? ''),
          `ride to ${id}: he brakes at the stop's landmark, the sign counts his haul (${sign})`,
        );
        const hour = await page.evaluate(() => window.__lx.eve());
        w.check(hour === STOPS.indexOf(id), `evening: at ${id} it is hour ${STOPS.indexOf(id)} (${hour})`);
        return;
      }
      if (await page.locator('[data-lx-calc], [data-lx-input="calc"]').count()) sawCalc = true;
      await page.waitForTimeout(250);
    }
    throw new Error(`ride to ${id}: never arrived`);
  };
  const saved = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), SLOT);

  await until(() => Boolean(window.__lx));
  await page.waitForSelector('[data-lx-card="intro"]');
  // owner, 2026-12-06: the game covers the full width of the screen
  const fw = await page.evaluate(() => window.__lx.state().width);
  const wantFw = Math.max(1366, Math.round((768 * SIZE[0]) / SIZE[1]));
  w.check(Math.abs(fw - wantFw) <= 1, `the frame is as wide as the window's shape (${fw} for ${SIZE.join('×')})`);
  const box = await page.locator('.lx-frame').boundingBox();
  w.check(
    Math.abs(box.width - SIZE[0]) <= 2,
    `the frame fills the window's width (${Math.round(box.width)} / ${SIZE[0]})`,
  );
  w.check(
    (await page.locator('[data-lx-title]').innerText()).includes('linéaire'),
    'the top bar names the lesson, not the world',
  );
  w.check((await page.locator('[data-lx-full]').count()) === 1, 'a full-screen button');
  w.check(
    (await page.locator('[data-lx-title] img[src="/brand/mark-color.svg"]').count()) === 1,
    'the Smarter Academy mark, top left',
  );
  // decision 2: the bike's colour, free, on the title card
  await click('[data-lx-color="rose"]');
  w.check(
    (await page.locator('[data-lx-bike] .lx-bike > path').first().getAttribute('stroke')) === '#e86fa3',
    'the bike takes the colour he picks',
  );
  await click('[data-lx-helmet="visiere"]');
  w.check((await page.locator('[data-lx-helmet="visiere"].is-on').count()) === 1, 'the helmet he picks is marked');
  await w.shot(page, '01-intro');
  // decision 4: ✕ opens a pause, « tests sans obstacles » off by default
  await click('[data-lx-quit]');
  await page.waitForSelector('[data-lx-pause]');
  w.check(!(await page.locator('[data-lx-nofoes]').isChecked()), 'pause: « tests sans obstacles » is off by default');
  w.check((await page.evaluate(() => window.__lx.scene())) === 'intro', 'pause: ✕ does not quit at once');
  await w.shot(page, '01b-pause');
  await btn('resume');
  w.check((await page.locator('[data-lx-pause]').count()) === 0, 'pause: « Reprendre » closes it');
  // the fiche, top right, at any moment: nothing lived yet, every window locked
  await click('[data-lx-fiche]');
  await page.waitForSelector('[data-lx-fiche-card]');
  w.check((await page.locator('.lx-fiche__locked').count()) === 1, 'fiche: a window not yet lived is locked');
  await click('[data-lx-fiche-close]');

  // ── the check-up: a platform run; the first answer wrong on purpose, the others right; no clock, no speed ──
  await btn('start');
  // the plan of 2026-12-07 — l’accroche: one real problem of the night, answered by instinct, never judged
  await page.waitForSelector('[data-lx-card="hook"]');
  w.check(
    (await page.locator('[data-lx-card="hook"] .lx-btn').count()) === 3 &&
      (await page.locator('[data-lx-card="hook"] h2').innerText()).includes('à temps'),
    'hook: before the check-up, the depot radios one problem — three answers by instinct',
  );
  await w.shot(page, '01b-hook');
  await btn('hook-unsure');
  await page.waitForSelector('[data-lx-card="check-intro"]', { timeout: 40000 });
  w.check((await saved())?.learn?.opening === 'unsure', 'hook: his answer is kept, nothing is judged');
  await w.shot(page, '02-check-intro');
  await btn('check-start');
  await until(
    () => window.__lx.run()?.phase === 'run' && /(^|\D)1\s\//.test(document.querySelector('[data-lx-ask]').innerText),
  );
  w.check(await page.locator('[data-lx-speed]').isHidden(), 'test: no speed control');
  await page.keyboard.press('ArrowRight');
  w.check((await page.evaluate(() => window.__lx.state().boost)) === 0, 'test: → does not speed him up');
  w.check((await page.locator('[data-lx-foe]').count()) >= 2, 'test: obstacles on the road between two questions');
  await page.keyboard.press('Space');
  await page.waitForTimeout(160);
  w.check((await page.evaluate(() => window.__lx.run().jumpY)) > 20, 'test: Space jumps');
  // owner, 2026-12-07: « speech starts talking before the question appears » — not read during the obstacles
  w.check(
    !(await page.evaluate(() => window.__lx.voice().asked)).includes('check-q1'),
    'voice: the question is NOT read while the obstacles run (its answers have not come yet)',
  );
  await page.waitForTimeout(500);
  await w.shot(page, '03-check-run');
  const total = await totalOf();
  w.check(total === 8, `check-up: eight questions (${total})`);
  w.check(
    await page.evaluate(() => window.__lx.state().musicOn),
    'music: on by default, it already plays in the check-up',
  );
  // owner, 2026-12-07: « the question and the answers must appear together in one moment »
  w.check(
    !(await page.locator('[data-lx-ask]').innerText()).includes('abscisse') &&
      (await page.locator('[data-lx-parcel]').count()) === 0,
    'check-up: while the obstacles run, no question yet (it comes with its parcels)',
  );
  await until(() => document.querySelector('[data-lx-parcel]'), null, 30000);
  w.check(
    (await page.locator('[data-lx-ask]').innerText()).includes('abscisse'),
    'check-up: the question appears with its parcels — an easy one first (an abscissa read)',
  );
  for (let q = 0; q < total; q += 1) {
    await parcelsReady(q + 1);
    const right = await page.evaluate(() => window.__lx.right());
    if (q === 0) {
      // owner, 2026-12-07: the road goes on and the parcels travel with him, as long as he needs — no clock
      const where = () =>
        page.evaluate(() => [...document.querySelectorAll('.lx-parcel')].map((n) => n.style.translate).join('|'));
      const before = await where();
      await page.waitForTimeout(2500);
      const now = await page.evaluate(() => window.__lx.run());
      w.check(now.phase === 'choose', 'test: the question waits for his answer, with no clock');
      // owner, 2026-12-07: Zéro reads the question (after what he was saying), then how to catch a parcel
      const said = await page.evaluate(() => window.__lx.voice().asked);
      w.check(
        said.includes('check-q1') && said.includes('run-hint'),
        `voice: the check-up's question is read aloud (${said.join(',')})`,
      );
      w.check(now.speed > 100, `test: the road keeps moving while he chooses (speed ${Math.round(now.speed)})`);
      w.check((await where()) !== before, 'test: the parcels travel and sway beside him');
      let touch = 0;
      for (let s = 0; s < 8; s += 1) {
        touch += await page.evaluate(() => {
          const r = [...document.querySelectorAll('.lx-parcel__box')].map((n) => n.getBoundingClientRect());
          return r.slice(1).filter((b, k) => b.left < r[k].right).length;
        });
        await page.waitForTimeout(250);
      }
      w.check(touch === 0, 'test: two swaying parcels never touch');
      await w.shot(page, '04-check-parcels');
    }
    await catchParcel(q === 0 ? (right + 1) % 3 : right);
    if (q === 1) w.check(/Rebond/.test(await sayText()), 'check-up: a right answer after a miss is a « Rebond »');
    if (q === 1) {
      // 2026-12-07 (game feel): the parcel he caught is loaded on his cargo box
      const loaded = await until(() => document.querySelectorAll('.lx-cargo').length >= 1, null, 5000).then(
        () => true,
        () => false,
      );
      w.check(loaded, 'check-up: a parcel caught right is stacked on his cargo box');
    }
    if (q === 0) {
      w.check((await page.locator('.lx-parcel.is-wrong').count()) === 1, 'check-up: HIS wrong parcel is marked');
      w.check(
        (await page.locator('.lx-parcel.is-right').count()) === 0,
        'check-up: after a wrong parcel, the right one is NOT shown',
      );
      await page.waitForTimeout(700);
      const after = await page.evaluate(() => ({
        phase: window.__lx.run().phase,
        speed: window.__lx.run().speed,
        dropped: document.querySelectorAll('.lx-parcel.is-dropped').length,
        left: document.querySelectorAll('.lx-parcel.is-ready:not(.is-wrong)').length,
        button: document.querySelectorAll('[data-lx-run-next]').length,
      }));
      w.check(after.dropped === 1, 'check-up: his wrong parcel loses its balloon and falls away');
      w.check(
        after.phase === 'choose' && after.left === 2 && after.button === 0 && after.speed > 100,
        'check-up: after a miss the two other parcels still ride with him, no « Continuer », he chooses again',
      );
      await noCoverRun('check-up');
      await w.shot(page, '05-check-wrong');
      // he tries again until he catches the right one — which is never pointed out
      await catchParcel(right);
      w.check(/Trouvé/.test(await sayText()), 'check-up: the right parcel on a second try goes on (« Trouvé ! »)');
    }
  }
  await page.waitForSelector('[data-lx-card="check-report"]', { timeout: 20000 });
  const met = await page.evaluate(() => window.__lx.run());
  w.check(
    met.cleared + met.stomps + met.bumps >= total,
    `test: he met obstacles on the way (${met.cleared} cleared, ${met.stomps} stomped, ${met.bumps} bumped)`,
  );
  w.check(
    (await page.locator('.lx-score b').innerText()) === String(total - 1),
    `check-up: ${total - 1} / ${total} counted`,
  );
  w.check(
    (await page.locator('[data-lx-revise]').count()) === 1,
    'check-up: the missed topic is offered to revise, once',
  );
  await w.shot(page, '05b-check-report');
  await btn('check-go');

  // ── the ride to the station: → speeds up, ← slows down, never under the ride's pace ──
  await until(() => window.__lx.scene() === 'ride');
  // 2026-12-07 (game feel): the depot he leaves is still on the pavement when the ride starts
  w.check((await page.evaluate(() => window.__lx.land())) !== null, 'ride: the place he leaves stays on the pavement');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  w.check((await page.evaluate(() => window.__lx.state().boost)) === 2, 'ride: → twice, two steps faster');
  await page.waitForTimeout(500);
  await w.shot(page, '06-ride');
  await click('[data-lx-slower]');
  w.check((await page.evaluate(() => window.__lx.state().boost)) === 1, 'ride: ◀ one step slower');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  w.check((await page.evaluate(() => window.__lx.state().boost)) === 0, 'ride: never slower than its own pace');
  // 2026-12-07 (game feel): Space jumps, a turbo meter fills, the depot stays behind him on the pavement
  await page.keyboard.press('Space');
  const jumped = await until(() => window.__lx.ride()?.jumpY > 20, null, 2000).then(
    () => true,
    () => false,
  );
  w.check(jumped, 'ride: Space makes him jump');
  w.check((await page.locator('[data-lx-turbo] [data-lx-turbo-fill]').count()) === 1, 'ride: the turbo meter is shown');
  await page.keyboard.press('ArrowRight');
  // owner, 2026-12-07: the music runs from the beginning to the end, full on the road (measured while Zéro is silent:
  // under his voice it is held very low, checked at the station)
  await until(() => !window.__lx.state().talking, null, 20000);
  const onRide = await page.evaluate(() => window.__lx.state());
  w.check(onRide.musicOn && onRide.musicLevel > 0.4, `music: it plays on the ride, full (${onRide.musicLevel})`);
  // owner, 2026-12-07: « the toggle button on off of the music is not working » — the REAL gain, off then on again
  const gain = () => page.evaluate(() => window.__lx.state().musicGain);
  // the fader steps every 60 ms: waited for, not timed (a busy machine — the E2E_RESUME twin — slows its steps)
  await click('[data-lx-music]');
  await until(() => window.__lx.state().musicGain < 0.01, null, 4000).catch(() => {});
  const off = await gain();
  await click('[data-lx-music]');
  await until(() => window.__lx.state().musicGain > 0.4, null, 4000).catch(() => {});
  const back = await gain();
  w.check(off < 0.01 && back > 0.4, `music: 🎵 turns it off (${off.toFixed(4)}) and on again (${back.toFixed(3)})`);
  await rideTo('borne');

  // ── 1. the charging station: free play on ONE charger (owner, 2026-12-06: « keep only one »), rebuilt as a pit
  //       stop on 2026-12-07 (owner: « i did not like this one … you could change everything ») ──
  await page.waitForSelector('[data-lx-plug]');
  w.check((await page.locator('[data-lx-post]').count()) === 1, 'borne: one charger only');
  w.check(
    (await page.locator('[data-lx-btn="hold"]').count()) === 0,
    'borne: no « hold » button — he acts on the plug',
  );
  w.check((await page.locator('[data-lx-cell]').count()) === 100, 'borne: the pack is 100 cells, one a percent');
  // owner, 2026-12-07: « real sounds effect … and a real music » — the CC0 recordings are fetched and decoded. Since
  // 2026-12-10 (SOUND.md) the music is the sound service's track, no decoded recording of the world (it is checked by
  // `musicOn` and `musicGain`), and every recording the world lists is decoded on its first sound (boom, pour, reward
  // with the others)
  const recorded = await page.evaluate(() => window.__lx.state().recorded);
  w.check(
    recorded.join(',') === 'bad,bell,bolt,boom,bump,good,great,jump,page,pour,reward,stomp,tap,whoosh',
    `sound: the 14 recorded effects are decoded (${recorded.join(', ')})`,
  );
  const inPlace = await page.evaluate(() => window.__lx.state());
  w.check(
    inPlace.musicOn && inPlace.musicLevel < onRide.musicLevel / 2,
    `music: in a mission place it keeps playing, its level DOWN (${inPlace.musicLevel})`,
  );
  await w.shot(page, '07-borne');
  await noCover('borne');
  // owner, 2026-12-07: Zéro's VOICE — the place's first line by itself, the music very low under it, ⏸ / ▶, 🔁, 🗣
  const vo = () => page.evaluate(() => window.__lx.voice());
  await until(() => window.__lx.voice().state === 'speaking', null, 15000);
  const v1 = await vo();
  w.check(v1.seq[0] === 'borne-play', `voice: the place's first line plays by itself (${v1.seq.join(',')})`);
  await page.waitForTimeout(900);
  const under = await gain();
  w.check(under < 0.08, `voice: the music drops very low while Zéro speaks (${under.toFixed(3)})`);
  // owner, 2026-12-07: the word he says lights up on his card, and it moves on
  const word1 = (await vo()).now;
  await page.waitForTimeout(1200);
  const word2 = (await vo()).now;
  const onCard = await page.evaluate(() => Boolean(document.querySelector('[data-lx-say] .lx-w.is-now')));
  w.check(
    onCard && word1 && word2 && word1 !== word2,
    `voice: his card's words light up one by one as he says them (« ${word1} » then « ${word2} »)`,
  );
  await w.shot(page, '07b-borne-voice');
  // the E2E_RESUME twin costs a page load: his line may be over by now — 🔁 says it again
  if ((await vo()).state !== 'speaking') {
    await click('[data-lx-voice-again]');
    await until(() => window.__lx.voice().state === 'speaking', null, 5000);
  }
  await click('[data-lx-voice-toggle]');
  w.check((await vo()).state === 'paused', 'voice: ⏸ stops him');
  await page.waitForTimeout(1800);
  const risen = await gain();
  w.check(risen > 0.15, `voice: the music comes back once he is silent (${risen.toFixed(3)})`);
  await click('[data-lx-voice-toggle]');
  await until(() => window.__lx.voice().state === 'speaking', null, 5000);
  w.check((await vo()).seq[0] === 'borne-play', 'voice: ▶ goes on with the same line');
  await page.waitForTimeout(600);
  await click('[data-lx-voice-again]');
  await until(() => window.__lx.voice().state === 'speaking', null, 5000);
  w.check((await vo()).k === 0, 'voice: 🔁 says it again from the start');
  await click('[data-lx-voice]');
  const silent = await vo();
  w.check(
    silent.state === 'idle' && !silent.on && (await page.locator('[data-lx-say].has-voice').count()) === 0,
    'voice: 🗣 off silences him and hides his controls',
  );
  await click('[data-lx-voice]');
  await until(() => window.__lx.voice().state === 'speaking', null, 5000);
  // since 2026-12-10 (SOUND.md) 🗣 is the STUDENT's voice switch, kept with his sound switches (`sa_sound`), not in
  // the lesson's save
  const switches = await page.evaluate((uid) => JSON.parse(localStorage.getItem(`u_${uid}_sa_sound`) ?? 'null'), UID);
  w.check(switches?.voice === true, 'voice: 🗣 on again, he speaks; the choice is saved');
  // owner, 2026-12-07: « 🗺️ Le plan » replaced the strip — the student opens what he did and where he is, never ahead
  w.check(
    (await page.locator('[data-lx-map-here]').innerText()).includes('La borne'),
    'map: the top bar names where he is (La borne)',
  );
  await click('[data-lx-map]');
  await page.waitForSelector('[data-lx-map-card]');
  const stops = await page.evaluate(() =>
    [...document.querySelectorAll('[data-lx-map-stop]')].map(
      (b) => `${b.dataset.lxMapStop}:${b.disabled ? 'locked' : 'open'}`,
    ),
  );
  w.check(
    stops.join(' ') === 'check:open borne:open gps:locked convoi:locked crepe:locked depot:locked rush:locked',
    `map: at the borne, the check-up and the borne open, the rest locked (${stops.join(' ')})`,
  );
  await w.shot(page, '07c-map');
  await click('[data-lx-map-close]');
  w.check((await page.locator('[data-lx-map-card]').count()) === 0, 'map: ✕ closes it, he is back where he was');
  // a client rides in with an empty pack and says what he needs; the first gesture is shown
  const station = () => page.evaluate(() => window.__lx.station());
  const packOn = async () => {
    await until(() => window.__lx.station()?.packReady, null, 10000);
    await page.waitForTimeout(450); // the pack lands on the bench
  };
  const plugClick = () => page.locator('[data-lx-plug]').click({ force: true }); // its halo pulses: never « stable »
  /** A charge of `n` minutes: the plug in (a click, or a real drag into the socket), out at the n-th minute. */
  const chargeFor = async (n, byDrag = false) => {
    await packOn();
    if (byDrag) {
      const [sx, sy] = await centre('.lx-st-socket');
      await drag('[data-lx-plug]', [sx - 22, sy]);
    } else await plugClick();
    await until((k) => window.__lx.station().minutes >= k, n, 20000);
    const lit = await page.evaluate(() => ({
      cells: document.querySelectorAll('.lx-cell.is-on').length,
      minutes: window.__lx.station().minutes,
    }));
    await plugClick();
    await page.waitForTimeout(350);
    return lit;
  };
  await packOn();
  w.check(
    (await page.locator('[data-lx-client]').count()) === 1 &&
      (await page.locator('[data-lx-wish]').innerText()).trim().length > 10,
    'borne: a teammate rides in and says what he needs',
  );
  w.check(
    await page.locator('[data-lx-hint]').isVisible(),
    'borne: the first gesture is shown (the plug into the pack)',
  );
  // under a minute: no ticket, he is told to leave it in
  await plugClick();
  await page.waitForTimeout(120);
  await plugClick();
  await page.waitForTimeout(300);
  w.check(
    (await page.locator('[data-lx-row]').count()) === 0 && /au moins une minute/.test(await sayText()),
    'borne: unplugged before the first minute, no ticket',
  );
  const bolts0 = await page.evaluate(() => window.__lx.state().bolts);
  const lit1 = await chargeFor(2, true);
  w.check(
    lit1.cells === 4 * lit1.minutes,
    `borne: dragged into the socket, a minute lights a column of four cells (${lit1.cells} cells, ${lit1.minutes} min)`,
  );
  w.check(await page.locator('[data-lx-hint]').isHidden(), 'borne: the hint goes at his first charge');
  const row1 = nums(await page.locator('[data-lx-row]').first().innerText());
  w.check(
    (await page.locator('[data-lx-row]').count()) === 1 &&
      row1[0] >= 2 &&
      row1[1] === row1[0] &&
      row1[2] === 4 * row1[0] &&
      row1.slice(3).join() === [row1[2], row1[0]].join() &&
      /= \?/.test(await page.locator('[data-lx-row]').first().innerText()),
    `borne: the ticket is written as the function says it — x, f(x) — and its quotient is left to him (${row1.join(' ')})`,
  );
  w.check(
    /^f\(\d+\) = \d+ %$/.test((await page.locator('[data-lx-pct]').innerText()).trim()) &&
      /x = \d+ min/.test(await page.locator('[data-lx-clock]').innerText()),
    'borne: the two counters carry the letters — x the minutes, f(x) the charge',
  );
  w.check(
    (await page.evaluate(() => window.__lx.state().bolts)) === bolts0 + 2 &&
      (await page.locator('[data-lx-wish].is-good').count()) === 1,
    'borne: a wish that is met — the client thanks him, +2 ⚡',
  );
  // the second client wants 10 min or more: 5 minutes are given all the same, and the wish comes back
  await packOn();
  w.check((await station()).wish.id === 'long', 'borne: the next client asks for 10 minutes or more');
  await chargeFor(5);
  await packOn();
  const again = await station();
  w.check(
    again.wish.id === 'long' && again.charges === 2 && (await page.locator('[data-lx-row]').count()) === 2,
    'borne: a wish that is not met is never a failure — its ticket is printed, the next client asks again',
  );
  w.check(await page.locator('[data-lx-btn="borne-tried"]').isHidden(), 'borne: a third duration is still to try');
  await chargeFor(11);
  const ticket = await page.locator('[data-lx-row]').count();
  w.check(ticket === 3, `borne: three charges on the line of tickets (${ticket})`);
  await w.shot(page, '08-borne-free');
  await noCover('borne free play');
  // the full pack: the plug comes out by itself at 100 %; then the clients ask for an exact charge, flagged on the pack
  await packOn();
  await plugClick();
  await until(() => window.__lx.station().charges === 4, null, 20000);
  const full = await page.locator('[data-lx-row]').last().innerText();
  w.check(
    /x = 25 min/.test(full) && /f\(25\) = 100 %/.test(full),
    'borne: at 100 % the plug comes out by itself (25 min)',
  );
  w.check(
    (await page.evaluate(() => window.__lx.state().badges)).includes('plein'),
    'borne: the full pack is the badge « Batterie pleine »',
  );
  await packOn();
  const exact = await station();
  w.check(
    exact.wish.id === 'exact' && (await page.locator('[data-lx-flag]:not([hidden])').count()) === 1,
    `borne: then a client asks for an exact charge, flagged on the pack (${exact.wish.target} %)`,
  );
  await w.shot(page, '09-borne-exact');
  await btn('borne-tried');
  // the council of 2026-12-08: the quotient is HIS — two tickets, typed; a wrong one is multiplied back, never corrected
  await page.waitForSelector('[data-lx-input="borne-quot"]', { timeout: 10000 });
  w.check(
    (await page.locator('[data-lx-row].is-ask').count()) === 1 && (await station()).phase === 'quotient',
    'borne: after the free play, one ticket is asked — its quotient is his to write',
  );
  await type('borne-quot', 5);
  await btn('borne-quot-go');
  await page.waitForTimeout(300);
  w.check(
    /le ticket dit/.test(await sayText()) && !/= 4\b/.test(await page.locator('[data-lx-row].is-ask').innerText()),
    'borne: a wrong quotient is multiplied back against the ticket; the right one is not shown',
  );
  await w.shot(page, '09b-borne-quotient');
  await noCover('borne quotient');
  await type('borne-quot', 4);
  await btn('borne-quot-go');
  await page.waitForTimeout(300);
  await type('borne-quot', 4);
  await btn('borne-quot-go');
  await page.waitForSelector('[data-lx-input="borne-guess"]', { timeout: 30000 });
  w.check(
    (await page.locator('[data-lx-row] small.is-open').count()) === 0,
    'borne: two quotients written, every ticket shows the same one',
  );
  // then ONE prediction before any formula, on a duration he has no ticket for
  const { guess } = await station();
  const had = await page
    .locator('[data-lx-row]')
    .evaluateAll((ns) => ns.map((n) => Number(n.dataset.lxRow.split('-')[1])));
  w.check(
    !had.includes(guess) && (await page.locator('[data-lx-tile]').count()) === 0,
    `borne: f(${guess}) is asked before any formula — a duration he has no ticket for (${had.join(' ')})`,
  );
  await w.shot(page, '09c-borne-guess');
  await noCover('borne guess');
  await type('borne-guess', 4 + guess);
  await btn('borne-guess-go');
  await page.waitForSelector('[data-lx-btn="borne-guess-again"]', { timeout: 20000 });
  w.check(
    !new RegExp(`\\b${4 * guess} %`).test(await sayText()),
    'borne: a wrong prediction is run on the pack; the right charge is not said',
  );
  await btn('borne-guess-again');
  await page.waitForSelector('[data-lx-input="borne-guess"]', { timeout: 10000 });
  const guess2 = (await station()).guess;
  await type('borne-guess', 4 * guess2);
  await btn('borne-guess-go');
  await page.waitForSelector('[data-lx-tile]', { timeout: 40000 });
  w.check(
    /minutes branchées/.test(await sayText()),
    'borne: the formula screen says what x and f(x) are — the minutes plugged, the % gained',
  );
  await click('[data-lx-tile="x + 4"]');
  await page.waitForTimeout(900);
  w.check(/Avec/.test(await sayText()), 'borne: a wrong formula is tested on HIS ticket');
  w.check(
    (await page.locator('[data-lx-row] small.is-no').count()) >= 1,
    'borne: each ticket shows what the formula says for it, ✗ where it differs',
  );
  await w.shot(page, '10-borne-formula-wrong');
  await click('[data-lx-tile="4x"]');
  // the plan of 2026-12-07 (« prévoir »): an estimate first, by eye — then his number
  await page.waitForSelector('[data-lx-estimate]', { timeout: 20000 });
  // owner, 2026-12-07 (« ta formule … » then silence): the prediction comes only once that sentence was said to its end
  w.check(
    (await page.evaluate(() => window.__lx.voice().heard)).includes('borne-formula-ok'),
    'voice: « Ta formule colle… » is said to its end before the prediction comes',
  );
  w.check(
    (await page.locator('[data-lx-input="borne"]').count()) === 0 &&
      (await page.locator('[data-lx-estimate] button').count()) === 2,
    'borne: before the number, an estimate — more or less than half the pack',
  );
  await w.shot(page, '10a-borne-estimate');
  await noCover('borne estimate');
  // decision 5: he opens the fiche on this question — his answer will be « aidée », kept quietly
  await click('[data-lx-fiche]');
  await page.waitForSelector('[data-lx-fiche-card]');
  await page.waitForTimeout(400);
  w.check(await page.evaluate(() => window.__lx.state().ducked), 'music: lower under the fiche');
  await click('[data-lx-fiche-close]');
  await btn('borne-est-less');
  let [minutes] = await labelNums('borne');
  await type('borne', 4 * minutes + 2);
  await btn('borne-go');
  await page.waitForTimeout(300);
  w.check(
    (await saved())?.aided?.some((a) => a.segment === 'borne') === true &&
      (await page.locator('[data-lx-toast].is-on').count()) === 1,
    'fiche: the answer given after opening it is « aidée », with one kind word',
  );
  await w.shot(page, '10b-borne-aided');
  await page.waitForSelector('[data-lx-btn="borne-again"]', { timeout: 15000 });

  w.check(
    !(await sayText()).includes(`${4 * minutes} %`),
    'borne: a wrong prediction does not show the right percentage',
  );
  await w.shot(page, '11-borne-wrong');
  // the diagnosis: twice the same family (he ADDS the coefficient and the minutes) → « L’atelier express »
  const learned = () => page.evaluate(() => window.__lx.learn());
  /** A reason clicked as a student does (a real click): the right one, or the first wrong one still open. */
  /** A repair that this wrong answer makes due (the second of its family): played with a real slide, then closed. */
  const mend = async () => {
    const due = await page
      .waitForFunction(
        () => document.querySelector('[data-lx-repair]') || !document.querySelector('[data-lx-stage]').inert,
        null,
        { timeout: 40000 },
      )
      .then(() => page.locator('[data-lx-repair]').count());
    if (!due) return false;
    const [px, py, pw] = await page.evaluate(() => {
      const r = document.querySelector('[data-lx-repair-pack]').getBoundingClientRect();
      return [r.left, r.top + r.height / 2, r.width];
    });
    await page.mouse.move(px + pw * 0.12, py);
    await page.mouse.down();
    await page.mouse.move(px + pw * 0.62, py, { steps: 10 });
    await page.mouse.up();
    await page.waitForSelector('[data-lx-repair-opt]', { timeout: 5000 });
    await page.evaluate(() => document.querySelector('[data-lx-repair]').lxRight.click());
    await page.waitForSelector('[data-lx-repair]', { state: 'detached', timeout: 8000 });
    return true;
  };
  const pickReason = async (right) => {
    await page.evaluate((r) => {
      const box = document.querySelector('[data-lx-reasons]');
      box.querySelectorAll('[data-lx-pick]').forEach((b) => b.removeAttribute('data-lx-pick'));
      const b = r ? box.lxRight : [...box.querySelectorAll('button')].find((q) => q !== box.lxRight && !q.disabled);
      b.setAttribute('data-lx-pick', '');
    }, right);
    await click('[data-lx-pick]');
  };
  for (let k = 0; k < 2; k += 1) {
    await btn('borne-again');
    await btn('borne-est-less');
    [minutes] = await labelNums('borne');
    await type('borne', 4 + minutes);
    await btn('borne-go');
    await page.waitForSelector('[data-lx-btn="borne-again"]', { timeout: 15000 });
    if (k === 0) {
      await page.waitForTimeout(1500);
      w.check(
        (await learned()).families.additive.met === 1 && (await page.locator('[data-lx-repair]').count()) === 0,
        'diagnosis: the first mistake of a family gets its reason only',
      );
    }
  }
  await page.waitForSelector('[data-lx-repair="additive"]', { timeout: 40000 });
  await page.waitForTimeout(500);
  w.check(
    (await page.locator('[data-lx-repair-opt]').count()) === 0,
    'repair: the second mistake of the family opens the atelier — no question before he has done the gesture',
  );
  await w.shot(page, '11b-repair');
  const [px, py, pw] = await page.evaluate(() => {
    const r = document.querySelector('[data-lx-repair-pack]').getBoundingClientRect();
    return [r.left, r.top + r.height / 2, r.width];
  });
  await page.mouse.move(px + pw * 0.12, py);
  await page.mouse.down();
  await page.mouse.move(px + pw * 0.62, py, { steps: 10 });
  await page.mouse.up();
  await page.waitForSelector('[data-lx-repair-opt]', { timeout: 5000 });
  const lit = await page.locator('[data-lx-repair] .lx-cell.is-on').count();
  w.check(
    lit === 16 && /4\s*\+\s*4\s*\+\s*4\s*\+\s*4/.test(await page.locator('[data-lx-repair-sum]').innerText()),
    `repair: he slides over the pack — four minutes are four columns of 4, the sum writes itself (${lit} cells)`,
  );
  await page.evaluate(() => {
    const card = document.querySelector('[data-lx-repair]');
    [...card.querySelectorAll('[data-lx-repair-opt]')].find((b) => b !== card.lxRight).click();
  });
  await page.waitForTimeout(300);
  w.check(
    (await page.locator('[data-lx-repair]').count()) === 1 &&
      (await page.locator('[data-lx-repair-opt].is-wrong').count()) === 1 &&
      (await page.locator('[data-lx-repair-opt].is-right').count()) === 0,
    'repair: the wrong writing is refused and stays wrong — the right one is not shown',
  );
  await w.shot(page, '11c-repair-ask');
  await page.evaluate(() => document.querySelector('[data-lx-repair]').lxRight.click());
  await page.waitForSelector('[data-lx-repair]', { state: 'detached', timeout: 8000 });
  const mended = await learned();
  w.check(
    mended.families.additive.repaired === 1 &&
      mended.families.additive.since === 0 &&
      (await page.evaluate(() => window.__lx.state().badges)).includes('reparation'),
    'repair: done — the family starts again from zero, the badge « Réparation »',
  );
  // the right number, a right estimate: « parce que »
  await btn('borne-again');
  [minutes] = nums(await page.locator('[data-lx-estimate] p').innerText());
  const before = (await page.evaluate(() => window.__lx.state())).bolts;
  await btn(4 * minutes > 50 ? 'borne-est-more' : 'borne-est-less');
  await type('borne', 4 * minutes);
  await btn('borne-go');
  await page.waitForSelector('[data-lx-reasons="because"]', { timeout: 15000 });
  await page.waitForTimeout(1100);
  w.check(
    (await page.evaluate(() => window.__lx.state())).bolts === before + 1,
    'borne: a right estimate is worth 1 ⚡ — judged by the pack, once it is charged',
  );
  w.check(
    (await page.locator('[data-lx-reasons] button').count()) === 3,
    'borne: a right prediction is followed by « pourquoi ? » — three reasons',
  );
  await w.shot(page, '11d-borne-because');
  await noCover('borne because');
  await pickReason(true);
  await page.waitForSelector('[data-lx-input="borne-rev"]', { timeout: 40000 });
  let know = await learned();
  w.check(
    know.skills.lineaire.forms.includes('explain') &&
      (await page.evaluate(() => window.__lx.state().badges)).includes('parceque'),
    'borne: the right reason at the first try is a form succeeded (« explain ») and the badge « Parce que »',
  );
  // « varier » 1: the reverse question — the result is known, he looks for the minutes
  await packOn();
  const { target } = await station();
  w.check(
    (await page.locator('[data-lx-flag]:not([hidden])').count()) === 1 &&
      (await page.locator('[data-lx-flag-text]').textContent()) === `${target} %`,
    `borne: the reverse question — a client wants ${target} % exactly, flagged on the pack`,
  );
  await w.shot(page, '11e-borne-reverse');
  await type('borne-rev', target / 4);
  await btn('borne-rev-go');
  await page.waitForSelector('[data-lx-btn="borne-turbo"]', { timeout: 20000 });
  know = await learned();
  w.check(
    /antécédent/.test(await sayText()) && know.skills.lineaire.forms.includes('reverse'),
    'borne: the minutes found are named an antecedent; two forms succeeded',
  );
  w.check(
    (await page.evaluate(() => window.__lx.learn && window.__lx.station().phase)) === 'shown',
    'borne: the pack charged to his number of minutes',
  );
  // « varier » 2: the trap — a charger that is NOT linear
  await btn('borne-turbo');
  await chargeFor(5);
  await chargeFor(10);
  await page.waitForSelector('[data-lx-reasons="turbo"]', { timeout: 15000 });
  const turbo = await page.locator('[data-lx-row^="T-"]').allInnerTexts();
  w.check(
    turbo.length === 2 && /30 %/.test(turbo[0]) && /40 %/.test(turbo[1]) && /30 ÷ 5 = 6/.test(turbo[0]),
    `borne: the Turbo charger starts at 20 % — two tickets whose quotients differ (${turbo.join(' | ').replace(/\n/g, ' ')})`,
  );
  await w.shot(page, '11f-borne-turbo');
  await noCover('borne turbo');
  await pickReason(false);
  await page.waitForTimeout(400);
  w.check(
    (await page.locator('[data-lx-reasons] .is-wrong').count()) === 1 &&
      (await page.locator('[data-lx-reasons] .is-right').count()) === 0 &&
      (await learned()).families.grows.met === 1,
    'borne: « oui, linéaire » is refused with what is wrong with IT, its family counted; the right one is not shown',
  );
  await pickReason(true);
  // « varier » 3: a teammate's ticket, filled by hand with one mistake — he finds it, then corrects it
  await page.waitForSelector('[data-lx-reasons="kenji"]', { timeout: 40000 });
  const { kx } = await station();
  const hand = await page.locator('[data-lx-row^="K-"]').innerText();
  w.check(
    hand.includes(`${kx} min`) && hand.includes(`+${4 + kx} %`),
    `borne: a teammate's hand-written ticket with one mistake (${hand.replace(/\n/g, ' ')})`,
  );
  await w.shot(page, '11g-borne-mate');
  await pickReason(true);
  await page.waitForSelector('[data-lx-input="borne-fix"]');
  await type('borne-fix', 4 + kx);
  await btn('borne-fix-go');
  await page.waitForTimeout(300);
  w.check(
    (await page.locator('[data-lx-row^="K-"].is-fixed').count()) === 0 && !(await sayText()).includes(`${4 * kx} %`),
    'borne: a wrong correction leaves the ticket as it is, and does not show the right one',
  );
  await type('borne-fix', 4 * kx);
  await btn('borne-fix-go');
  await page.waitForTimeout(500);
  w.check(
    (await page.locator('[data-lx-row^="K-"].is-fixed').innerText()).includes(`+${4 * kx} %`),
    'borne: corrected — the ticket now shows HIS number',
  );
  await w.shot(page, '11h-borne-fixed');
  // owner, 2026-12-08: the copy comes by itself once Zéro's sentence is said
  await copy('borne copy', '12-borne-copy');
  await windowOf('lineaire', '13-window-lineaire');
  w.check((await page.locator('[data-lx-fiche-count]').innerText()) === '1/4', 'fiche: one window lived');

  // ── 2. the GPS: three rides, the ruler, the jam ──
  await rideTo('gps');
  await page.waitForSelector('[data-lx-knob]');
  w.check(
    (await page.locator('[data-lx-btn="ride"]').count()) === 0 &&
      (await page.locator('[data-lx-place="gps"] [data-lx-speed]').count()) === 4,
    'gps: no « hold » button — a throttle with three notches and a traffic light, on the street',
  );
  // owner, 2026-12-08: the place is a live street — a speed chosen and the bike rides by itself, a pin every 15 s
  const ride = async (id) => {
    await click(`[data-lx-speed="${id}"]`);
    await until(() => window.__lx.station().riding, null, 3000);
    await until(() => !window.__lx.station().riding, null, 9000);
    await page.waitForTimeout(300);
  };
  // the first ride by the knob itself, pulled up to the notch of 6 m/s
  await drag('[data-lx-knob]', await centre('[data-lx-speed="s6"]'));
  await until(() => window.__lx.station().riding, null, 3000);
  await page.waitForTimeout(1500);
  const mid = await station();
  w.check(
    mid.bike > 100 && (await page.locator('.lx-pin').count()) >= 1,
    `gps: the knob pulled to 6 m/s — the bike rides along the street and the GPS drops pins (${Math.round(mid.bike)} m)`,
  );
  await until(() => !window.__lx.station().riding, null, 9000);
  const ruleOn = async (id) => {
    const dots = await centres(`[data-lx-ride="${id}"] [data-lx-dot]`);
    await drag('[data-lx-end="0"]', dots[0]);
    await drag('[data-lx-end="1"]', dots[dots.length - 1]);
    await page.waitForTimeout(300);
    return dots.length;
  };
  w.check(
    (await page.locator('[data-lx-ride="s6"] [data-lx-dot]').count()) === 8 &&
      (await page.locator('.lx-pin').count()) === 8,
    'gps: eight dots, one every 15 s — and eight pins on the street',
  );
  await w.shot(page, '14-gps-ride');
  await noCover('gps');
  await ruleOn('s6');
  w.check(
    (await page.locator('[data-lx-fit="s6"]').count()) === 1,
    'gps: the ruler on every dot of 6 m/s meets the origin',
  );
  await ride('s4');
  await ruleOn('s4');
  w.check((await page.locator('[data-lx-fit="s4"]').count()) === 1, 'gps: …and the one of 4 m/s');
  await ride('jam');
  await ruleOn('jam');
  w.check((await page.locator('[data-lx-fit="jam"]').count()) === 0, 'gps: the ruler never fits the ride in traffic');
  await w.shot(page, '15-gps-three-rides');
  await btn('gps-tried');
  // « dire »: what his steady rides have in common — a wrong one first, refused by his own ride in traffic
  await page.waitForSelector('[data-lx-reasons="common"]');
  await page.waitForTimeout(400);
  await w.shot(page, '15b-gps-common');
  await noCover('gps common');
  await pickReason(false);
  await page.waitForTimeout(300);
  w.check(
    (await page.locator('[data-lx-reasons] .is-wrong').count()) === 1 &&
      (await page.locator('[data-lx-reasons] .is-right').count()) === 0,
    'gps: « dire » — a statement that is not enough is refused with what is wrong with IT',
  );
  await pickReason(true);
  // « prévoir »: an estimate against the half-way line, then the ordinate
  await page.waitForSelector('[data-lx-estimate]', { timeout: 40000 });
  await btn('gps-est-less');
  let [x] = await labelNums('gps');
  await type('gps', 6 * x - 6);
  await btn('gps-go');
  await page.waitForSelector('[data-lx-btn="gps-again"]', { timeout: 5000 });
  w.check(!(await sayText()).includes(String(6 * x)), 'gps: a wrong point does not show the right ordinate');
  await w.shot(page, '16-gps-wrong');
  await btn('gps-again');
  [x] = nums(await page.locator('[data-lx-estimate] p').innerText());
  const boltsG = (await page.evaluate(() => window.__lx.state())).bolts;
  await btn(6 * x > 480 ? 'gps-est-more' : 'gps-est-less');
  await type('gps', 6 * x);
  await w.shot(page, '17-gps-point');
  await noCover('gps point (« Placer le point »)');
  await btn('gps-go');
  await page.waitForSelector('[data-lx-reasons="because"]', { timeout: 5000 });
  await page.waitForTimeout(1100);
  w.check(
    (await page.evaluate(() => window.__lx.state())).bolts === boltsG + 1,
    'gps: a right estimate (above or under the half-way line) is worth 1 ⚡, judged by his point',
  );
  await w.shot(page, '17b-gps-because');
  await pickReason(true);
  // « varier » 1: the reverse question — the distance is known, he types the abscissa
  await page.waitForSelector('[data-lx-input="gps-rev"]', { timeout: 40000 });
  let gps = await station();
  await type('gps-rev', gps.target / 6 + 10);
  await btn('gps-rev-go');
  await mend();
  await page.waitForSelector('[data-lx-btn="gps-rev-again"]', { timeout: 5000 });
  w.check(
    !(await sayText()).includes(`(${gps.target / 6}`) && /plus haut/.test(await sayText()),
    'gps: the reverse question — a wrong abscissa is placed on the line, too high; the right one is not shown',
  );
  await btn('gps-rev-again');
  gps = await station();
  await type('gps-rev', gps.target / 6);
  await btn('gps-rev-go');
  await page.waitForSelector('[data-lx-btn="gps-trap"]', { timeout: 5000 });
  w.check(/antécédent/.test(await sayText()), 'gps: the abscissa found is named an antecedent');
  await w.shot(page, '17c-gps-reverse');
  // « varier » 2: the trap — a teammate with a head start: aligned dots, not through the origin
  await btn('gps-trap');
  await until(() => window.__lx.station().headDone, null, 10000);
  await page.waitForTimeout(300);
  w.check(
    (await page.locator('[data-lx-ride="head"] [data-lx-dot]').count()) === 8,
    'gps: the teammate with a head start — eight dots of his own',
  );
  await ruleOn('head');
  await page.waitForSelector('[data-lx-reasons="trap"]', { timeout: 5000 });
  w.check(
    (await page.locator('[data-lx-fit="head"]').innerHTML()).includes('(0 ; 120)'),
    'gps: his ruler fits those dots, and the line meets the axis at (0 ; 120) — not the origin',
  );
  await w.shot(page, '17d-gps-trap');
  await noCover('gps trap');
  await pickReason(false);
  await page.waitForTimeout(300);
  w.check(
    (await learned()).families.origin.met >= 1 && (await page.locator('[data-lx-reasons] .is-right').count()) === 0,
    'gps: « oui, linéaire » is refused, its family (the origin forgotten) counted',
  );
  await pickReason(true);
  // « varier » 3: a teammate's point with abscissa and ordinate swapped — he says it, then drags it right
  await page.waitForSelector('[data-lx-reasons="mate"]', { timeout: 40000 });
  gps = await station();
  w.check(
    gps.fix[0] === 6 * gps.sx && gps.fix[1] === gps.sx,
    `gps: a teammate's point, swapped (${gps.fix.join(' ; ')} for the abscissa ${gps.sx})`,
  );
  await w.shot(page, '17e-gps-mate');
  await pickReason(true);
  await page.waitForSelector('[data-lx-btn="gps-fix-go"]');
  await btn('gps-fix-go');
  await page.waitForTimeout(300);
  w.check(
    (await page.locator('[data-lx-btn="gps-done"]').count()) === 0 && !(await sayText()).includes(`${6 * gps.sx})`),
    'gps: the point validated where it stands is refused, the right place not shown',
  );
  const to = await page.evaluate(([px, py]) => window.__lx.station().at(px, py), [gps.sx, 6 * gps.sx]);
  await drag('[data-lx-fix]', to);
  gps = await station();
  w.check(
    gps.fix[0] === gps.sx && gps.fix[1] === 6 * gps.sx,
    `gps: he drags the point — it snaps to the grid (${gps.fix.join(' ; ')})`,
  );
  await w.shot(page, '17f-gps-fix');
  await btn('gps-fix-go');
  await page.waitForTimeout(500);
  // owner, 2026-12-08: the copy comes by itself once Zéro's sentence is said
  await copy('gps copy', '18-gps-copy');
  await windowOf('droite', null);

  // ── 3. the convoy: the line he drags, then the test ──
  await rideTo('convoi');
  await page.waitForSelector('[data-lx-input="convoi"]');
  w.check(/Relais/.test(await page.locator('[data-lx-ask]').innerText()), 'convoi: a relay with a teammate');
  const [hx, hy] = await centre('[data-lx-handle]');
  await page.mouse.move(hx, hy);
  await page.mouse.down();
  await page.mouse.move(hx, hy - 120, { steps: 8 });
  await page.mouse.up();
  w.check(
    (await page.locator('[data-lx-input="convoi"]').inputValue()) !== '',
    'convoi: dragging his line sets his cruise control',
  );
  await w.shot(page, '19-convoi-drag');
  await noCover('convoi');
  const board = async () => nums(await page.locator('.lx-board__nums').innerText());
  let [t, d] = await board();
  await type('convoi', d / t + 1);
  await btn('convoi-go');
  await mend();
  await page.waitForSelector('[data-lx-btn="convoi-again"]', { timeout: 10000 });
  await w.shot(page, '20-convoi-wrong');
  await btn('convoi-again');
  [t, d] = await board();
  await type('convoi', d / t);
  await btn('convoi-go');
  // « dire »: how he found his speed — the upside-down quotient first, refused with what it would have done
  await page.waitForSelector('[data-lx-reasons="rule"]', { timeout: 10000 });
  await page.waitForTimeout(300);
  await w.shot(page, '20b-convoi-rule');
  await noCover('convoi rule');
  await pickReason(false);
  await page.waitForTimeout(300);
  w.check(
    (await page.locator('[data-lx-reasons] .is-wrong').count()) === 1 &&
      (await page.locator('[data-lx-reasons] .is-right').count()) === 0,
    'convoi: « dire » — a wrong writing of the speed is refused with what it would have done',
  );
  await pickReason(true);
  // « prévoir »: the test, typed
  await until(() => window.__lx.station().turn === 1, null, 40000);
  await page.waitForSelector('[data-lx-input="convoi"]');
  w.check((await page.locator('[data-lx-handle]').count()) === 0, 'convoi: the test has no line to drag');
  [t, d] = await board();
  await type('convoi', d / t);
  await btn('convoi-go');
  await page.waitForSelector('[data-lx-reasons="because"]', { timeout: 10000 });
  await page.waitForTimeout(300);
  await w.shot(page, '21-convoi-right');
  w.check(
    /1 seconde/.test(await page.locator('[data-lx-reasons]').innerText()),
    'convoi: « pourquoi ? » asks what the coefficient MEANS (the distance of one second)',
  );
  await pickReason(true);
  // « varier » 1: the point of abscissa 1 on her line — its ordinate is the coefficient
  await page.waitForSelector('[data-lx-input="convoi-unit"]', { timeout: 40000 });
  let cv = await station();
  await type('convoi-unit', cv.rv.a + 1);
  await btn('convoi-unit-go');
  await page.waitForTimeout(300);
  w.check(
    (await page.locator('[data-lx-btn="convoi-trap"]').count()) === 0 && !(await sayText()).includes(`${cv.rv.a} m`),
    'convoi: a wrong ordinate for the abscissa 1 is refused, the coefficient is not said',
  );
  w.check(
    await mend(),
    'convoi: his second « one more » mistake since the station opens the atelier again, before he can answer',
  );
  await type('convoi-unit', cv.rv.a);
  await btn('convoi-unit-go');
  await page.waitForSelector('[data-lx-btn="convoi-trap"]', { timeout: 5000 });
  w.check(
    (await page.locator('[data-lx-unit-label]').textContent()) === `(1 ; ${cv.rv.a})`,
    'convoi: the loupe shows the point (1 ; a) — the image of 1 is the coefficient',
  );
  await w.shot(page, '21b-convoi-unit');
  // « varier » 2: the trap — two checkpoints, two quotients: his line takes one, then the other, never both
  await btn('convoi-trap');
  await page.waitForSelector('[data-lx-handle]');
  for (const k of [0, 1]) {
    const [tt, dd] = (await station()).trap[k];
    const to = await page.evaluate((a) => window.__lx.station().handleAt(a), dd / tt);
    await drag('[data-lx-handle]', to);
    await page.waitForTimeout(200);
    if (k === 0) {
      cv = await station();
      w.check(
        cv.hits[0] && !cv.hits[1] && cv.phase === 'trap',
        'convoi: the trap — his line through her first point misses the second',
      );
      await w.shot(page, '21c-convoi-trap');
    }
  }
  await page.waitForSelector('[data-lx-reasons="trap"]', { timeout: 5000 });
  await page.waitForTimeout(300);
  await w.shot(page, '21d-convoi-trap-ask');
  await noCover('convoi trap');
  await pickReason(true);
  w.check(
    (await page.evaluate(() => window.__lx.state().badges)).includes('piege'),
    'convoi: « non, pas linéaire » at the first try is the badge « Œil de lynx »',
  );
  // « varier » 3: a teammate's quotient upside down — he names it, then types the right coefficient
  await page.waitForSelector('[data-lx-reasons="mate"]', { timeout: 40000 });
  cv = await station();
  w.check(
    (await page.locator('[data-lx-mate-calc]').innerText()).replace(/\s/g, '').includes(`${cv.mate.t}÷${cv.mate.d}`),
    `convoi: a teammate's calculation, upside down (a = ${cv.mate.t} ÷ ${cv.mate.d})`,
  );
  await w.shot(page, '21e-convoi-mate');
  await pickReason(true);
  await page.waitForSelector('[data-lx-input="convoi-fix"]');
  await type('convoi-fix', cv.mate.a + 2);
  await btn('convoi-fix-go');
  await mend();
  await page.waitForTimeout(300);
  w.check(
    (await page.locator('[data-lx-btn="convoi-next"]').count()) === 0 &&
      !(await sayText()).includes(`${cv.mate.a} m/s`),
    'convoi: a wrong correction is refused with where it would lead, the right one not shown',
  );
  await type('convoi-fix', cv.mate.a);
  await btn('convoi-fix-go');
  await page.waitForTimeout(500);
  // owner, 2026-12-08: the copy comes by itself once Zéro's sentence is said
  await copy('convoi copy', '22-convoi-copy');
  await windowOf('coefficient', '23-window-coefficient');

  // ── 4. the crêperie: the scale he sets ──
  await rideTo('crepe');
  await page.waitForSelector('[data-lx-btn="ladle"]');
  // owner, 2026-12-08: « inside the lesson in any stage the student could open the lab … and return to the lesson from
  // where he left »: 🧪 in the header lays the lab over the place, closing it gives the place back untouched
  await btn('ladle');
  await page.waitForTimeout(400);
  const beforeLab = JSON.stringify(await station());
  await click('[data-lx-lab]');
  await page.waitForSelector('[data-lx-labhost] [data-lesson-lab]', { timeout: 20000 });
  const inLab = await page.evaluate(() => window.__lx.state());
  w.check(
    inLab.lab === true && inLab.musicLevel < 0.001,
    'lab: 🧪 opens « Mon labo » over the lesson, the music silent',
  );
  w.check(
    (await page.locator('[data-lx-labhost] [data-wb-on]').count()) === 1,
    'lab: it is the workbench, with an atelier that serves this lesson on the table',
  );
  await w.shot(page, '23b-lab-over-lesson');
  w.check(
    /Retour à la leçon/.test(await page.locator('[data-lx-labhost] [data-wb-close]').innerText()),
    'lab: its way out says « Retour à la leçon », not a bare ✕',
  );
  await click('[data-wb-close]');
  await page.waitForFunction(() => !window.__lx.state().lab);
  w.check(
    JSON.stringify(await station()) === beforeLab && (await page.locator('[data-lesson-lab]').count()) === 0,
    'lab: closed, the place is exactly where he left it',
  );
  await btn('unladle'); // the ladle poured for this check is taken back: the place's own walk starts from none
  await page.waitForTimeout(300);
  for (let k = 0; k < 3; k += 1) {
    await btn('ladle');
    await page.waitForTimeout(400);
  }
  await page.waitForSelector('[data-lx-yes]');
  await w.shot(page, '24-crepe-ask');
  await click('[data-lx-yes="true"]');
  w.check(/déjà/.test(await sayText()), 'crêpe: « yes » is answered by what the scale showed with 0 ladle');
  await click('[data-lx-yes="false"]');
  await page.waitForSelector('[data-lx-btn="empty"]');
  // a TARE with the flour still in: 0 on the display, but not proportional
  await click('[data-lx-btn="tare"]');
  w.check(/déjà/.test(await sayText()), 'crêpe: a TARE with flour in the bowl is not proportional, he is told why');
  await btn('empty');
  w.check(
    (await page.locator('[data-lx-scale].is-neg').count()) === 1,
    'crêpe: emptied after that TARE, the scale goes below 0',
  );
  await w.shot(page, '25-crepe-setup');
  await noCover('crêpe');
  await click('[data-lx-btn="tare"]');
  w.check((await page.locator('[data-lx-display]').innerText()) === '0', 'crêpe: TARE with the empty bowl shows 0');
  for (let k = 0; k < 3; k += 1) {
    await btn('ladle');
    await page.waitForTimeout(400);
  }
  await page.waitForSelector('[data-lx-input="model"]', { timeout: 5000 });
  await type('model', 40);
  await btn('model-go');
  // « prévoir »: an estimate (fewer or more than 14 ladles), then his number of ladles
  await page.waitForSelector('[data-lx-estimate]');
  await btn('crepe-est-less');
  let kitchen = await station();
  await type('crepe', kitchen.need / 40 - 1);
  await btn('crepe-go');
  await mend();
  await page.waitForSelector('[data-lx-btn="crepe-again"]', { timeout: 20000 });
  await w.shot(page, '26-crepe-wrong');
  await btn('crepe-again');
  await page.waitForSelector('[data-lx-estimate]');
  kitchen = await station();
  await btn(kitchen.need / 40 >= 14 ? 'crepe-est-more' : 'crepe-est-less');
  await type('crepe', kitchen.need / 40);
  await btn('crepe-go');
  await page.waitForSelector('[data-lx-reasons="because"]', { timeout: 20000 });
  await page.waitForTimeout(300);
  await w.shot(page, '26b-crepe-because');
  await noCover('crêpe because');
  await pickReason(false);
  await page.waitForTimeout(300);
  w.check(
    (await page.locator('[data-lx-reasons] .is-wrong').count()) === 1 &&
      (await page.locator('[data-lx-reasons] .is-right').count()) === 0,
    'crêpe: « pourquoi ? » — a wrong reason (the image instead of the equation) is refused',
  );
  await pickReason(true);
  // « varier » 1: the other way round — the ladles are known, he predicts the mass
  await page.waitForSelector('[data-lx-input="crepe-mass"]', { timeout: 40000 });
  kitchen = await station();
  await type('crepe-mass', 40 * kitchen.poured);
  await btn('crepe-mass-go');
  await page.waitForSelector('[data-lx-btn="crepe-note"]', { timeout: 20000 });
  w.check(
    (await station()).shown === 40 * kitchen.poured && /image/.test(await sayText()),
    `crêpe: the direct question — ${kitchen.poured} ladles poured, the mass he predicted is the image`,
  );
  await w.shot(page, '26c-crepe-mass');
  // « varier » 2: Lou's note, the bowl weighed with the flour — he names it, then weighs again himself
  await btn('crepe-note');
  await page.waitForSelector('[data-lx-reasons="note"]');
  kitchen = await station();
  w.check(
    kitchen.shown === 40 * kitchen.nx + 250 && kitchen.tare === 0,
    `crêpe: Lou's note — ${kitchen.nx} ladles weighed with the bowl (${kitchen.shown} g)`,
  );
  await w.shot(page, '26d-crepe-note');
  await pickReason(true);
  await page.waitForSelector('[data-lx-btn="empty"]');
  await btn('tare');
  await page.waitForTimeout(300);
  w.check(
    (await station()).phase === 'fixnote' && (await page.locator('[data-lx-btn="crepe-done"]').count()) === 0,
    'crêpe: TARE with the flour still in the bowl does not correct the weighing',
  );
  await btn('empty');
  await btn('tare');
  for (let k = 0; k < kitchen.nx; k += 1) {
    await btn('ladle');
    await page.waitForTimeout(400);
  }
  await page.waitForTimeout(500);
  w.check(
    (await station()).shown === 40 * kitchen.nx,
    'crêpe: emptied, tared, poured again — the scale shows the flour alone, the note is corrected',
  );
  await w.shot(page, '26e-crepe-note-fixed');
  // owner, 2026-12-08: the copy comes by itself once Zéro's sentence is said
  await copy('crêpe copy', '27-crepe-copy');
  await windowOf('modeliser', '28-window-modeliser');

  // ── 5. the depot: the crossroads — one function under four faces, six parcels to sort, a copy to correct ──
  await rideTo('depot');
  await page.waitForSelector('[data-lx-face="order"]');
  await page.waitForSelector('[data-lx-btn="depot-order-go"]');
  let dep = await station();
  // a wrong function first, set by the hand: the order's own face says what is wrong with HIS function
  await drag('[data-lx-handle]', await page.evaluate((a) => window.__lx.station().handleAt(a), dep.order.a - 2));
  w.check(
    (await page.locator(`[data-lx-cell="${dep.order.x}"]`).innerText()) === String((dep.order.a - 2) * dep.order.x) &&
      (await page.locator('[data-lx-phrase-a]').innerText()) === String(dep.order.a - 2),
    'depot: the four faces move together from his one coefficient (line → table, sentence)',
  );
  await btn('depot-order-go');
  await page.waitForTimeout(300);
  w.check(
    (await station()).orderK === 0 && !(await sayText()).includes(String(dep.order.a * dep.order.x)),
    'depot: a wrong function is refused on the order’s face, the order’s value is not repeated as an answer',
  );
  await w.shot(page, '28c-depot-faces');
  await noCover('depot faces');
  for (let k = 0; k < 3; k += 1) {
    await until(
      (n) => window.__lx.station().orderK === n && document.querySelector('[data-lx-btn="depot-order-go"]'),
      k,
      40000,
    );
    dep = await station();
    await type('depot-a', dep.order.a);
    await btn('depot-set');
    await btn('depot-order-go');
  }
  await page.waitForSelector('[data-lx-crate]', { timeout: 40000 });
  w.check((await page.locator('[data-lx-crate]').count()) === 6, 'depot: six parcels to sort onto two shelves');
  await page.waitForTimeout(400);
  await w.shot(page, '28d-depot-sort');
  const LINEAR = { kilo: true, taxi: false, through: true, off: false, same: true, differ: false };
  const parcelIds = await page.locator('[data-lx-crate]').evaluateAll((ns) => ns.map((n) => n.dataset.lxCrate));
  for (const [n, id] of parcelIds.entries()) {
    const shelf = (yes) => centre(`[data-lx-shelf="${yes ? 'yes' : 'no'}"]`);
    if (n === 0) {
      await drag(`[data-lx-crate="${id}"]`, await shelf(!LINEAR[id]));
      await page.waitForTimeout(300);
      w.check(
        (await page.locator('[data-lx-belt] [data-lx-crate]').count()) === 6 &&
          (await page.locator('[data-lx-reasons]').count()) === 0,
        'depot: a parcel on the wrong shelf comes back to the belt',
      );
    }
    if (n === 1) {
      // without dragging: a click picks the parcel, a click on the shelf puts it there
      await click(`[data-lx-crate="${id}"]`);
      await click(`[data-lx-shelf="${LINEAR[id] ? 'yes' : 'no'}"] h3`);
    } else await drag(`[data-lx-crate="${id}"]`, await shelf(LINEAR[id]));
    await page.waitForSelector('[data-lx-reasons]', { timeout: 5000 });
    if (n === 0) {
      await w.shot(page, '28e-depot-sign');
      await noCover('depot sign');
    }
    await pickReason(true);
    await until(() => !document.querySelector('[data-lx-reasons]'), null, 5000);
  }
  await page.waitForSelector('[data-lx-paper]', { timeout: 40000 });
  dep = await station();
  w.check(
    (await page.locator('[data-lx-shelf="yes"] [data-lx-crate]').count()) === 3 ||
      (await page.locator('[data-lx-paper]').count()) === 1,
    'depot: the six parcels sorted, each with its sign — the copy comes',
  );
  // a right line clicked first: told it is right, the wrong one never shown
  await click(`[data-lx-paper-line="${dep.copy.wrong === 0 ? 1 : 0}"]`);
  await page.waitForTimeout(250);
  w.check(
    (await page.locator('[data-lx-paper-line].is-found').count()) === 0 &&
      (await page.locator('[data-lx-input="depot-fix"]').count()) === 0,
    'depot: a right line clicked is said right — the wrong line is not shown',
  );
  await click(`[data-lx-paper-line="${dep.copy.wrong}"]`);
  await page.waitForSelector('[data-lx-input="depot-fix"]');
  await w.shot(page, '28f-depot-copy');
  await noCover('depot copy');
  await type('depot-fix', dep.copy.answer);
  await btn('depot-fix-go');
  await page.waitForSelector('[data-lx-btn="depot-done"]');
  w.check(
    (await page.locator('[data-lx-paper-line].is-fixed').count()) === 1 &&
      (await page.evaluate(() => window.__lx.state().badges)).includes('correcteur'),
    'depot: the wrong line corrected by his number — the badge « Correcteur »',
  );
  await w.shot(page, '28g-depot-fixed');

  // ── 6. the last round: a final test in three parts, no clock ──
  await rideTo('rush');
  await page.waitForSelector('[data-lx-btn="rush-start"]');
  // decision 4: the last round without obstacles, chosen in the pause
  await click('[data-lx-quit]');
  await page.waitForSelector('[data-lx-pause]');
  await page.locator('[data-lx-nofoes]').check();
  await btn('resume');
  await btn('rush-start');
  await until(() => window.__lx.run()?.phase === 'run');
  w.check(
    (await page.locator('[data-lx-foe="bot"], [data-lx-foe="cone"]').count()) === 0,
    'pause: « tests sans obstacles » — no cone, no grignoteur in the last round',
  );
  await parcelsReady(1);
  const orders = await totalOf();
  for (let q = 0; q < orders; q += 1) {
    if (q) await parcelsReady(q + 1);
    if (q === 3) await w.shot(page, '29-rush');
    await catchParcel(await page.evaluate(() => window.__lx.right()));
  }
  w.check(orders === 5, `last round, part 1: five orders on the road (${orders})`);
  // part 2 — the sort: linear or not, then why
  for (let k = 0; k < 4; k += 1) {
    await page.waitForSelector('[data-lx-card="rush-sort"] [data-lx-btn="rush-sort-yes"]:not([disabled])', {
      timeout: 40000,
    });
    const text = (await page.locator('[data-lx-sort-text]').innerText()).trim();
    const linear = /robinet/.test(text) || (/5x/.test(text) && !/\+/.test(text));
    if (k === 0) {
      await w.shot(page, '29b-rush-sort');
      await btn(linear ? 'rush-sort-no' : 'rush-sort-yes');
      await page.waitForTimeout(250);
      w.check(
        (await page.locator('[data-lx-reasons]').count()) === 0,
        'last round, part 2: a wrong side is refused, no reason asked yet',
      );
    }
    await btn(linear ? 'rush-sort-yes' : 'rush-sort-no');
    await page.waitForSelector('[data-lx-reasons="rush-sort"]');
    if (k === 0) await w.shot(page, '29c-rush-sort-why');
    await pickReason(true);
    await until(
      (t) =>
        document.querySelector('[data-lx-sort-text]')?.innerText.trim() !== t ||
        document.querySelector('[data-lx-card="rush-problem"]'),
      text,
      10000,
    );
  }
  // part 3 — the opening question, written as at the brevet, then answered again
  await page.waitForSelector('[data-lx-card="rush-problem"] [data-lx-hole]');
  await page.waitForTimeout(300);
  await w.shot(page, '29d-rush-problem');
  const holes = page.locator('[data-lx-card="rush-problem"] input[data-lx-hole]');
  for (const [i, v] of [6, 900, 120].entries()) await holes.nth(i).fill(String(v));
  await click('[data-lx-word="à temps"]');
  await click('[data-lx-word="moins"]');
  const cardBox = await page.locator('[data-lx-card="rush-problem"]').boundingBox();
  w.check(
    cardBox.y + cardBox.height <= 768,
    `rush: the last copy and its button stand whole on the screen (bottom ${Math.round(cardBox.y + cardBox.height)})`,
  );
  await btn('copy-check');
  // line 4 of the copy is his answer of the evening: no second question (owner, 2026-12-08)
  w.check(
    (await page.locator('[data-lx-close]').count()) === 0,
    'rush: the copy’s conclusion is not asked a second time',
  );
  await page.waitForSelector('[data-lx-card="end"]', { timeout: 40000 });
  const fin = await saved();
  w.check(
    fin?.learn?.opening === 'unsure' &&
      fin?.learn?.closing === 'yes' &&
      (await page.locator('[data-lx-end-hook]').innerText()).includes('Je ne sais pas encore'),
    'end: the opening question closes the evening — his two answers side by side',
  );
  w.check(
    (await page.locator('[data-lx-end-mended]').count()) === 1 &&
      (await page.locator('[data-lx-end-advice]').count()) === 1,
    'end: the mistakes he repaired are shown as wins, and ONE advice',
  );
  w.check(
    (await page.locator('[data-lx-card="end"] [data-lx-mastery]').count()) === 4,
    'end: each of the four windows shows its three bars',
  );
  w.check((await page.locator('[data-lx-btn="end-train"]').count()) === 1, 'end: the brevet training is offered');
  w.check((await page.locator('.lx-stars .is-on').count()) >= 1, 'end: at least one star, never three empty');
  // 2026-12-07 (game feel): the evening's badges — feats, never a grade — on the last card and in the save
  const won = await page.locator('[data-lx-badges] [data-lx-badge].is-on').count();
  w.check(
    (await page.locator('[data-lx-badges] [data-lx-badge]').count()) === 12 &&
      (await page.locator('[data-lx-badge="livreur"].is-on').count()) === 1 &&
      (await page.locator('[data-lx-badge="rebond"].is-on').count()) === 1,
    `end: the twelve badges, his own lit (${won}: « Tournée complète » and « Rebond » among them)`,
  );
  // owner, 2026-12-06: « the content is not designed well » — the four windows fit, nothing overflows
  const spill = await page.evaluate(() => {
    const card = document.querySelector('[data-lx-card="end"]').getBoundingClientRect();
    const bad = [];
    document.querySelectorAll('[data-lx-end-key], [data-lx-end-key] em, [data-lx-card="end"] .lx-btn').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (n.scrollWidth > n.clientWidth + 1 || r.left < card.left - 1 || r.right > card.right + 1)
        bad.push(n.textContent.trim().slice(0, 24));
    });
    if (card.bottom > window.innerHeight || card.right > window.innerWidth) bad.push('the card');
    return bad;
  });
  w.check(spill.length === 0, `end: nothing overflows${spill.length ? ` (${spill.join(' | ')})` : ''}`);
  await page.waitForTimeout(800);
  await w.shot(page, '30-end');
  // the fiche, now whole, from the top right
  await click('[data-lx-fiche]');
  await page.waitForSelector('[data-lx-fiche-card]');
  w.check((await page.locator('.lx-fiche__tabs .is-locked').count()) === 0, 'fiche: the four windows are open');
  // owner, 2026-12-11: the manipulation beside the rule is a bench he moves (kit2d/bench.js), one per window
  const benchText = () =>
    page.evaluate(() =>
      ['[data-kb-formula]', '[data-kb-scene]', '[data-kb-say]']
        .map((q) => document.querySelector(q).textContent)
        .join(),
    );
  const pull = async (sel, dx, dy) => {
    const [x, y] = await centre(sel);
    await drag(sel, [x + dx, y + dy]);
  };
  const tryBench = async (key, shotName, moves) => {
    await click(`[data-lx-tab="${key}"]`);
    let was = await benchText();
    for (const [what, move] of moves) {
      await move();
      const now = await benchText();
      w.check(now !== was, `bench ${key}: ${what} changes what it says`);
      was = now;
    }
    w.check((await page.locator('.kb__quest.is-won').count()) === 1, `bench ${key}: its challenge is won by his hand`);
    await w.shot(page, shotName);
  };
  const field = (id, v) => () =>
    page.fill(`[data-kb-in="${id}"]`, String(v)).then(() => page.press(`[data-kb-in="${id}"]`, 'Enter'));
  await tryBench('lineaire', '31-bench-lineaire', [
    ['pulling the minutes', () => pull('[data-drag="x"]', 120, 0)],
    ['typing 15 minutes', field('x', 15)],
  ]);
  await tryBench('droite', '31b-bench-droite', [
    ['lifting the ruler off the origin', () => pull('[data-drag="r"]', 0, -70)],
    ['putting it back', () => pull('[data-drag="r"]', 0, 70)],
    ['placing his point on the line', field('y', 8)],
  ]);
  await tryBench('coefficient', '31c-bench-coefficient', [
    ['stretching the seconds', () => pull('[data-drag="a"]', 60, 0)],
    ['sharing the distance', () => click('[data-press="divide"]')],
  ]);
  await tryBench('modeliser', '31d-bench-modeliser', [
    ['one more ladle', () => click('[data-press="more"]')],
    ['the bowl on the scale', () => page.locator('[data-press="start"]').last().click()],
    ['the bowl taken off', () => page.locator('[data-press="start"]').last().click()],
    ['typing 13 ladles', field('x', 13)],
  ]);
  await click('[data-lx-fiche-close]');
  const last = await saved();
  w.check(
    last?.finished === true && last?.v === 1 && last?.keys?.length === 4,
    'the evening is saved as finished, its four windows kept',
  );
  w.check(last?.look?.color === 'rose' && last?.noFoes === true, 'the save keeps his bike and his pause choice');
  w.check(
    last?.orders?.length === 4 && last?.badges?.length === won,
    `the save keeps his four deliveries and his ${won} badges`,
  );
  // the evening done: every stop of the map is open, and a click takes him there at once
  await click('[data-lx-map]');
  await page.waitForSelector('[data-lx-map-card]');
  w.check(
    (await page.locator('[data-lx-map-stop][disabled]').count()) === 0,
    'map: the evening done, every stop is open',
  );
  await click('[data-lx-map-stop="gps"]');
  await until(() => document.querySelector('[data-lx-map-here]')?.textContent.includes('GPS'), null, 10000);
  w.check(
    (await page.locator('[data-lx-map-card]').count()) === 0 && (await saved())?.finished === true,
    'map: a click on « Le GPS » takes him there, his save unchanged',
  );

  // ── the outings: the next day, the title card offers « La tournée du lendemain »; it fills the third bar ──
  await page.evaluate(() => {
    window.__lx.day(0);
    window.__lx.jump('intro');
  });
  await page.waitForSelector('[data-lx-card="intro"]');
  w.check(
    (await page.locator('[data-lx-btn="start-outing"]').count()) === 0 &&
      (await page.locator('[data-lx-outing-wait]').count()) === 1,
    'outing: the same evening none is due — the card says when the next one comes',
  );
  await page.evaluate(() => {
    window.__lx.day(1);
    window.__lx.jump('intro');
  });
  await page.waitForSelector('[data-lx-btn="start-outing"]');
  await w.shot(page, '31b-outing-due');
  await btn('start-outing');
  await btn('outing-start');
  await until(() => window.__lx.run()?.phase === 'run');
  await parcelsReady(1);
  const outs = await totalOf();
  for (let q = 0; q < outs; q += 1) {
    if (q) await parcelsReady(q + 1);
    await catchParcel(await page.evaluate(() => window.__lx.right()));
  }
  await page.waitForSelector('[data-lx-card="outing-end"]', { timeout: 20000 });
  const solid = await learned();
  w.check(
    outs === 5 && Object.values(solid.skills).every((k) => k.solid) && solid.outings.length === 1,
    'outing: five questions; every skill he got right at the first try is now « solide »',
  );
  w.check(
    (await page.locator('[data-lx-card="outing-end"] [data-lx-mastery="3"]').count()) === 4,
    'outing: the third bar is filled on its end card',
  );
  await w.shot(page, '31c-outing-end');

  // the cards that had no voice: only sentences built from HIS answers may stay text
  const misses = await page.evaluate(() => window.__lx.voice().misses);
  console.log(`voice: ${misses.length} card texts without a line:\n  ${misses.join('\n  ')}`);
  const missing = await page.evaluate(() => window.__lx.voice().missing);
  console.log(`voice: ${missing.length} lines said in this walk had no clip: ${missing.join(' ')}`);
  // owner, 2026-12-07 (« this one does not have the highlight », the check-up's intro): every line said lights up its text
  // owner, 2026-12-07 (the borne: « it starts talking then it gets interrupted … so bad »): no sentence of Zéro is cut
  // by the lesson itself — only a gesture of the student may cut him
  const cuts = await page.evaluate(() => window.__lx.voice().cuts);
  w.check(cuts.length === 0, `voice: the lesson never cuts Zéro mid-sentence (${cuts.join(' · ') || 'none'})`);
  const unread = await page.evaluate(() => window.__lx.voice().unread);
  w.check(
    unread.length === 0,
    `voice: every line said had its text on screen to light up (${unread.join(' ') || 'all'})`,
  );

  // ── a lesson has ONE world (founder, 2026-12-10): the hike's word opens NO world — the lesson's home ──
  await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=randonnee`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
  const former = await page.evaluate(() => ({
    world: Boolean(document.querySelector('[data-gameworld], [data-lx-root]')),
    body: document.body.innerText.length,
  }));
  w.check(!former.world && former.body > 0, '?monde=randonnee opens no former world: the lesson’s home');
  // the home is not a world: a plain picture, its own walk (`lesson-doors.mjs`) checks that screen
  if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/32-no-former-world.png` });
});
