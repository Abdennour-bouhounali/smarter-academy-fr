// THE WALK OF « La soirée des talents » (`talent-show`, lesson `prouver-avec-le-calcul-litteral`): played on a running
// vite of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut,
// no text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no
// control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop)
// and as a student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the
// ride (pure play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line. EVERY
// GESTURE IS WALKED WITH THE REAL MOUSE (`mouseDrag`, page.mouse): the cards drawn from the pack (none first), the
// envelope copied alone then the whole tray, the cards given back, a tray into the hat; the ropes tied (one twice
// first), the product cards sorted (one in a wrong basket first); the number cards fed to Léa's and Tom's machines (an
// agreeing one first); a card moved between seats, the +1 card laid on the red −1 card (GAME_WORLD.md §0bis).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/talent-show.mjs <outDir>   [TS_FROM=<place>] [TS_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'prouver-avec-le-calcul-litteral';
const CHAPTER = 'nombres_calculs';
const w = createWalk('talent-show');

// the places' geometry, in the scene's viewBox (gameworld/talentShow/field.js)
const DECK = [810, 300];
const HAT = [810, 470];
const TRAY = (i) => [235 + 300 * i, 325]; // a tray's centre
const TRAY_RIM = (i) => [235 + 300 * i, 385]; // a point of the tray's body, away from its envelope and its cards
const ENV = [174, 320]; // the envelope of the first tray
const FAN = (i) => [282 + 300 * i, 312];
const KNOB = (k) => [[170, 290][k], 350];
const TERM = (j) => [[590, 710][j], 280];
const PROD = (r) => [215 + r * 150, 430];
const PILE = { x2: [250, 560], x: [480, 560], n: [710, 560] };
const NUM = (v) => [165 + v * 70, 520];
const HOPPER = [480, 170];
const SEAT = (s) => [[200, 480, 760][s], 380];
const SEAT_CARD = (s, k) => [SEAT(s)[0] + 30 + k * 34, 384];

await w.run(async () => {
  const { page } = await w.student({ uid: 9630, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  const noCover = async (where) => {
    const hit = await page.evaluate(() => {
      const say = document.querySelector('[data-k2-say]');
      if (!say?.classList.contains('is-on')) return [];
      const s = say.getBoundingClientRect();
      return [...document.querySelectorAll('.k2-dock button, .k2-dock input, .k2-copy button, .k2-copy input')]
        .filter((n) => n.offsetParent && !n.hidden)
        .map((n) => n.getBoundingClientRect())
        .filter((r) => r.width && !(r.right <= s.left || r.left >= s.right || r.bottom <= s.top || r.top >= s.bottom))
        .map((r) => `${Math.round(r.left)},${Math.round(r.top)}`);
    });
    w.check(hit.length === 0, `${where}: Zéro's card covers no control${hit.length ? ` (${hit.join(' ')})` : ''}`);
  };
  const noCut = async (where) => {
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      !v?.cuts?.length,
      `${where}: no sentence of the voice was cut${v?.cuts?.length ? ` (${v.cuts.join(', ')})` : ''}`,
    );
  };
  /** A REAL drag (every gesture is walked with the mouse at least once): down on `from`, moved in steps, up on `to`. */
  const mouseDrag = async (from, to) => {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.mouse.move(to[0], to[1], { steps: 14 });
    await page.mouse.up();
  };
  /** A wrong answer, then: the right one is NOT on screen (his value stays, the world says what is wrong with it). */
  const wrongNotFollowedByRight = async (where, right) => {
    const text = await sayText();
    w.check(!text.includes(String(right)), `${where}: after a wrong answer, the right one (${right}) is not shown`);
  };
  /** The voice's highlight: the word said lights up in the text shown for its line (`data-k2-read`), and moves on. */
  const textLights = async (where) => {
    await until(() => window.__k2.voice()?.state === 'speaking', null, 15000);
    await until(() => window.__k2.voice().now !== null, null, 8000);
    const word1 = (await page.evaluate(() => window.__k2.voice())).now;
    const lit = await page.evaluate(() => Boolean(document.querySelector('[data-k2-read] .k2-w.is-now')));
    await page.waitForTimeout(900);
    const word2 = (await page.evaluate(() => window.__k2.voice())).now;
    w.check(
      lit && word1 && word2 && word1 !== word2,
      `${where}: its words light up one by one as he says them (« ${word1} » then « ${word2} »)`,
    );
  };
  /** The parcel run (kit2d, Ligne Express's): the first parcel wrong on purpose, the right one never marked after it. */
  const parcelRun = async (where, endSel) => {
    let n = 0;
    for (;;) {
      const atNow = await page
        .waitForFunction(
          (sel) => {
            if (document.querySelector(sel)) return 'end';
            const all = [...document.querySelectorAll('[data-k2-parcel]')];
            return window.__k2.right() >= 0 && all.length >= 2 && all.every((p) => p.classList.contains('is-ready'))
              ? 'choose'
              : null;
          },
          endSel,
          { timeout: 90000 },
        )
        .then((h) => h.jsonValue());
      if (atNow === 'end') break;
      const r = await page.evaluate(() => window.__k2.right());
      if (n === 0) {
        const wrong = r === 0 ? 1 : 0;
        await page.locator(`[data-k2-parcel="${wrong}"]`).click({ force: true });
        await until((i) => document.querySelector(`[data-k2-parcel="${i}"]`)?.classList.contains('is-wrong'), wrong);
        w.check(
          !(await page.locator(`[data-k2-parcel="${r}"]`).getAttribute('class')).includes('is-right'),
          `${where}: after a wrong parcel, the right one is not marked`,
        );
        const said = await page.evaluate(() => window.__k2.voice());
        w.check(
          said.seq.some((id) => /^why-\d+$/.test(id)),
          `${where}: the wrong answer's reason is spoken (${said.seq.join(' ') || 'nothing'})`,
        );
      }
      await page.locator(`[data-k2-parcel="${r}"]`).click({ force: true });
      if (n === 0) {
        const found = await page
          .waitForFunction(() => window.__k2.voice().seq.includes('kit-found'), null, { timeout: 15000 })
          .then(
            () => true,
            () => false,
          );
        w.check(found, `${where}: the right answer after a wrong one is spoken (« Trouvé ! On repart. »)`);
      }
      await until((i) => window.__k2.right() !== i, r, 20000);
      n += 1;
    }
    w.check(n >= 1, `${where}: ${n} questions caught on parcels`);
  };

  const FROM = process.env.TS_FROM ?? '';
  const NOVOICE = Boolean(process.env.TS_NOVOICE);
  const ORDER = ['', 'coulisses', 'repetition', 'defi', 'final', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  /** A number typed in a field, then its « Valider ✓ ». */
  const answer = async (id, v) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 });
    await f.fill(String(v));
    await btn(`${id}-ok`);
  };
  const reason = async (id, wrongFirst = false) => {
    await page.waitForSelector(`[data-k2-reasons="${id}"]`, { timeout: 90000 });
    if (wrongFirst) {
      await page.evaluate((id) => {
        const box = document.querySelector(`[data-k2-reasons="${id}"]`);
        [...box.querySelectorAll('button')].find((b) => b !== box.k2Right).click();
      }, id);
      await page.waitForTimeout(400);
      const cls = await page.evaluate(
        (id) => document.querySelector(`[data-k2-reasons="${id}"]`).k2Right.className,
        id,
      );
      w.check(!/is-right/.test(cls), `${id}: after a wrong reason, the right one is not marked`);
      await w.shot(page, `r-${id}-wrong`);
    }
    await page.evaluate((id) => document.querySelector(`[data-k2-reasons="${id}"]`).k2Right.click(), id);
  };
  /** Waits until the place's state passes `fn(s, arg)` (a pure function, sent as its source). */
  const placeState = (fn, arg, timeout = 30000) =>
    page.waitForFunction(
      ([src, a]) => {
        const s = document.querySelector('[data-k2-place]')?.tsState?.();
        // eslint-disable-next-line no-new-func
        return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
      },
      [String(fn), arg],
      { timeout },
    );
  /** A point of the place's viewBox → the screen. */
  const pt = (X, Y) =>
    page.evaluate(
      ([X, Y]) => {
        const svg = document.querySelector('[data-k2-place] [data-k2-svg]');
        const p = svg.createSVGPoint();
        p.x = X;
        p.y = Y;
        const q = p.matrixTransform(svg.getScreenCTM());
        return [q.x, q.y];
      },
      [X, Y],
    );
  const drag = async (a, b) => {
    await mouseDrag(await pt(...a), await pt(...b));
    await page.waitForTimeout(250);
  };
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .ts-q, .k2-q, .k2-copy, .ts-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  /** Zéro stands at his size on the stage: as tall as a friend, never tiny. */
  const zeroSize = async (where) => {
    const r = await page.evaluate(() => {
      const z = document.querySelector('[data-k2-place] [data-ts-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-ts-person]')?.getBoundingClientRect().height ?? 0;
      return [z, p];
    });
    w.check(
      r[0] > 0 && r[1] > 0 && r[0] / r[1] > 0.7,
      `${where}: Zéro at his size (${Math.round(r[0])} px, a person ${Math.round(r[1])} px)`,
    );
  };
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'coulisses') {
      await page.waitForTimeout(2500);
      await w.shot(page, '10-ride');
    }
    await page.evaluate(() => window.__k2.boost(4));
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 120000);
    if (to !== 'rush') await until((id) => window.__k2.scene() === id, to, 60000);
  };
  /** The brevet copy: a wrong first hole on purpose (marked, HIS value kept), then the right fill; then the windows. */
  const copy = async (where, shotName, windows = 1) => {
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    const right = await page.evaluate(() => window.__k2.holes());
    w.check(right.length >= 3, `${where}: the copy has holes to fill (${right.length}: ${right.join(' | ')})`);
    const fill = async (wrong) => {
      const inputs = page.locator('[data-k2-copy] input[data-k2-hole]');
      let k = 0;
      for (const r of right) {
        if (/^-?[\d,.]+$/.test(r)) {
          await inputs.nth(k).fill(wrong && k === 0 ? String(Number(r.replace(',', '.')) + 1) : r);
          k += 1;
        } else
          await page
            .locator(`[data-k2-copy] [data-k2-word="${r.replace(/"/g, '\\"')}"]`)
            .first()
            .click();
      }
    };
    await fill(true);
    await btn('copy-check');
    await page.waitForTimeout(300);
    const first = page.locator('[data-k2-copy] input[data-k2-hole]').first();
    if (await first.count())
      w.check(
        (await first.evaluate((n) => n.classList.contains('is-no'))) &&
          (await first.inputValue()) !== right.find((r) => /^-?[\d,.]+$/.test(r)),
        `${where}: a wrong hole is marked and keeps HIS number`,
      );
    await w.shot(page, shotName);
    await noCover(`${where} copy`);
    await dark(`${where} copy`);
    await fill(false);
    await btn('copy-check');
    for (let k = 0; k < windows; k += 1) {
      await page.waitForSelector('[data-k2-btn="understood"]', { timeout: 60000 });
      await page.waitForTimeout(700);
      await w.shot(page, `${shotName}-window${k || ''}`);
      await btn('understood');
      await page.waitForTimeout(500);
    }
  };

  /** A wrong number typed, HIS number told (the right one not shown), then the right one. */
  const wrongThenRight = async (id, wrong, right, where, hide) => {
    await answer(id, wrong);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight(where, hide ?? right);
    await answer(id, right);
  };

  await until(() => window.__k2?.scene());
  if (!FROM) {
    await w.shot(page, '01-intro');
    await noCover('intro');
    await page.evaluate(() => window.__k2.map(false));
    const studentOpen = await page.locator('[data-k2-map-stop]:not([disabled])').count();
    await w.shot(page, '02-map-student');
    await page.locator('[data-k2-map-close]').click();
    await page.evaluate(() => window.__k2.map(true));
    const teacherOpen = await page.locator('[data-k2-map-stop]:not([disabled])').count();
    await w.shot(page, '03-map-teacher');
    w.check(
      teacherOpen > studentOpen,
      `the map: a teacher opens every stop (${teacherOpen}), a student those reached (${studentOpen})`,
    );
    await page.locator('[data-k2-map-close]').click();
    if (await page.locator('[data-k2-lab]').count()) {
      await page.locator('[data-k2-lab]').first().click();
      await page.waitForSelector('[data-k2-labhost] [data-lesson-lab]', { timeout: 20000 });
      w.check(await page.evaluate(() => window.__k2.state().lab), 'the lab opens over the lesson');
      await w.shot(page, '04-lab');
      await page.locator('[data-k2-labhost] [data-wb-close]').click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-yes');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('coulisses');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « Les coulisses »: Inès's trick followed with the cards, the trays and the hat ──
  if (from('coulisses')) {
    await until(() => window.__k2.scene() === 'coulisses', null, 60000);
    await page.waitForSelector('[data-k2-btn="co-add-done"]', { timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '11-coulisses');
    await noCover('coulisses');
    await dark('coulisses');
    await zeroSize('coulisses');
    await btn('co-add-done'); // no card yet
    await page.waitForTimeout(300);
    w.check(/0 carte|aucune carte/i.test(await sayText()), 'coulisses: HIS tray with no card is told');
    for (let k = 0; k < 5; k += 1) {
      await drag(DECK, TRAY(0));
      await placeState((s, n) => s.trays[0].cards === n, k + 1);
    }
    await w.shot(page, '12-coulisses-five');
    await btn('co-add-done');
    await reason('co-step-0', true);
    // ×2: the envelope copied alone is told as HIS table, then undone; then the whole tray
    await placeState((s) => s.phase === 'times', null, 60000);
    await drag(ENV, TRAY(1));
    await placeState((s) => s.trays[1] && s.trays[1].cards === 0);
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('coulisses, the envelope alone', '2x + 10');
    await w.shot(page, '13-coulisses-env-alone');
    await placeState((s) => s.trays[1] === null, null, 30000);
    await page.waitForTimeout(800);
    await drag(TRAY_RIM(0), TRAY(1));
    await placeState((s) => s.trays[1] && s.trays[1].cards === 5);
    await w.shot(page, '14-coulisses-two-trays');
    await reason('co-step-1', true);
    // −10: the cards given back to the pack
    await placeState((s) => s.phase === 'take', null, 60000);
    await drag(FAN(0), DECK);
    await drag(FAN(1), DECK);
    await placeState((s) => s.trays.every((t) => !t || !t.cards));
    await reason('co-step-2', true);
    // ÷2: a tray into Inès's hat
    await placeState((s) => s.phase === 'split', null, 60000);
    await drag(TRAY_RIM(1), HAT);
    await placeState((s) => s.trays.filter(Boolean).length === 1);
    await reason('co-step-3', true);
    await page.waitForSelector('[data-k2-reasons="co-dire"]', { timeout: 90000 });
    await page.waitForTimeout(300);
    await w.shot(page, '15-coulisses-open');
    await reason('co-dire', true);
    for (let k = 0; k < 3; k += 1) await reason(`co-pred-${k}`, k === 0);
    await page.waitForSelector('[data-k2-input="co-try"]', { timeout: 60000 });
    await w.shot(page, '16-coulisses-tom');
    await wrongThenRight('co-try', 14, 20, 'coulisses, Tom’s number');
    await copy('coulisses', '18-coulisses-copy');
  }

  // ── « La répétition »: two numbers, the ropes, the cards in their baskets ──
  if (from('repetition')) {
    if (FROM !== 'repetition') await ride('repetition');
    await until(() => window.__k2.scene() === 'repetition', null, 60000);
    await page.waitForSelector('[data-k2-input="re-try-0"]', { timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '21-repetition');
    await noCover('repetition');
    await dark('repetition');
    await zeroSize('repetition');
    await answer('re-try-0', 12); // out of the boards' range
    await page.waitForTimeout(300);
    await answer('re-try-0', 1);
    await answer('re-try-1', 1); // the same number again
    await page.waitForTimeout(300);
    w.check(/1/.test(await sayText()), 'repetition: the same number again is told');
    await answer('re-try-1', 4);
    await placeState((s) => s.mode === 'tie', null, 60000);
    await w.shot(page, '22-repetition-tried');
    await drag(KNOB(0), TERM(0));
    await placeState((s) => s.ropes.length === 1);
    await drag(KNOB(0), TERM(0)); // the same rope twice: told, not tied
    await page.waitForTimeout(400);
    await placeState((s) => s.ropes.length === 1);
    await w.shot(page, '23-repetition-twice');
    await drag(KNOB(0), TERM(1));
    await drag(KNOB(1), TERM(0));
    await drag(KNOB(1), TERM(1));
    await placeState((s) => s.ropes.length === 4);
    await placeState((s) => s.mode === 'sort', null, 60000);
    await w.shot(page, '24-repetition-cards');
    await drag(PROD(0), PILE.n); // x² into the numbers: told, it glides back
    await page.waitForTimeout(400);
    await placeState((s) => !s.cards[0].pile);
    await drag(PROD(0), PILE.x2);
    await drag(PROD(1), PILE.x);
    await drag(PROD(2), PILE.x);
    await drag(PROD(3), PILE.n);
    await placeState((s) => s.cards.every((c) => c.pile));
    await w.shot(page, '25-repetition-sorted');
    await wrongThenRight('re-sum', 6, 5, 'repetition, the x of the basket');
    await reason('re-dire', true);
    // PRÉVOIR: a miss deals a new version; then the right number
    await answer('re-pred-0', 4);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight('repetition, a prediction', 'Bien vu');
    await page.waitForSelector('[data-k2-input="re-pred-1"]', { timeout: 60000 });
    await w.shot(page, '26-repetition-predict');
    await answer('re-pred-1', 3);
    await reason('re-tom', true);
    await w.shot(page, '27-repetition-tom');
    await copy('repetition', '28-repetition-copy');
  }

  // ── « Le défi de Léa »: number cards fed to two machines until they differ ──
  if (from('defi')) {
    if (FROM !== 'defi') await ride('defi');
    await until(() => window.__k2.scene() === 'defi', null, 60000);
    await placeState((s) => s.live.length === 1, null, 90000);
    await page.waitForTimeout(400);
    await w.shot(page, '31-defi');
    await noCover('defi');
    await dark('defi');
    await zeroSize('defi');
    await drag(NUM(2), HOPPER);
    await placeState((s) => s.fed === 2 && s.live[0] === 5);
    await w.shot(page, '32-defi-two');
    await drag(NUM(5), HOPPER);
    await placeState((s) => s.live.length === 10, null, 60000);
    await page.waitForTimeout(400);
    await drag(NUM(2), HOPPER); // a number where they agree: told by its values
    await page.waitForTimeout(500);
    w.check(/14/.test(await sayText()), 'defi: an agreeing number is told by its values (14 and 14)');
    await drag(NUM(3), HOPPER);
    await placeState((s) => s.live.length === 0 && s.fed === 3);
    await w.shot(page, '33-defi-found');
    await reason('de-dire', true);
    await reason('de-proof', true);
    // Tom: 2x and x + 7 agree at 7 only
    await placeState((s) => s.who === 'Tom' && s.live.length === 10, null, 90000);
    await page.waitForTimeout(300);
    await drag(NUM(7), HOPPER);
    await page.waitForTimeout(500);
    w.check(/14/.test(await sayText()), 'defi: Tom’s agreeing number is told (7 gives 14 and 14)');
    await w.shot(page, '34-defi-tom-agree');
    await drag(NUM(1), HOPPER);
    await placeState((s) => s.live.length === 0 && s.fed === 1);
    await reason('de-nina', true);
    await w.shot(page, '35-defi-nina');
    await copy('defi', '38-defi-copy');
  }

  // ── « Le grand final »: three neighbours' seats, the piles made equal, the seat named from the middle ──
  if (from('final')) {
    if (FROM !== 'final') await ride('final');
    await until(() => window.__k2.scene() === 'final', null, 60000);
    await placeState((s) => s.mode === 'share', null, 90000);
    await page.waitForTimeout(400);
    await w.shot(page, '41-final');
    await noCover('final');
    await dark('final');
    await zeroSize('final');
    await drag(SEAT_CARD(2, 1), SEAT(0));
    await placeState((s) => s.seats.every((x) => x.cards === 1));
    await w.shot(page, '42-final-equal');
    await wrongThenRight('fi-times', 2, 3, 'final, the times');
    await reason('fi-dire', true);
    await answer('fi-pred-0', 43); // 3 × 14 + 1: a new row is dealt
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight('final, a prediction', '45');
    await page.waitForSelector('[data-k2-input="fi-pred-1"]', { timeout: 60000 });
    await w.shot(page, '43-final-predict');
    await answer('fi-pred-1', 84);
    await placeState((s) => s.mode === 'cancel', null, 60000);
    await page.waitForTimeout(400);
    await w.shot(page, '44-final-middle');
    await drag(SEAT_CARD(2, 0), SEAT_CARD(0, 0));
    await placeState((s) => !s.seats[0].owed && !s.seats[2].cards);
    await reason('fi-middle', true);
    await reason('fi-pair', true);
    await w.shot(page, '45-final-pair');
    await copy('final', '48-final-copy');
  }

  if (from('rush')) {
    if (FROM !== 'rush') await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '60-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`);
    await copy('the last round', '61-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    if (!FROM)
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'coulisses' ? await page.locator('[data-k2-end-key]').count() : 0;
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-ts-lab-x]', { timeout: 15000 });
      const kind = await page.locator('[data-ts-lab]').getAttribute('data-ts-lab');
      await page
        .locator('[data-ts-lab-x]')
        .fill(String({ machine: 5, preuve: 5, 'contre-exemple': 0, entiers: 10 }[kind]));
      await page.locator('[data-ts-lab-x]').press('Enter'); // the bench judges a number when he stops
      await page.waitForTimeout(250);
      await w.shot(page, `63-fiche-lab-${k}`);
      // the bench moved by hand: a step of the slip, a rope tied, a card fed to the machines, a card shared
      const said = () => page.locator('[data-ts-lab-out]').innerText();
      // what the bench shows: its formula and its lines (a gesture may change only the formula)
      const shown = () => page.locator('[data-ts-lab]').innerText();
      const before = await shown();
      if (kind === 'machine') await page.locator('[data-kb-scene] [data-press="step:1"]').first().click();
      else {
        const box = await page.locator('[data-kb-scene]').first().boundingBox();
        const scale = Math.min(box.width / 720, box.height / 370);
        const id = { preuve: 'rope:0', 'contre-exemple': 'card:3', entiers: 'card:2' }[kind];
        const piece = await page.locator(`[data-kb-scene] [data-drag="${id}"]`).first().boundingBox();
        const [gx, gy] = [piece.x + piece.width / 2, piece.y + piece.height / 2];
        const [dx, dy] = { preuve: [230, 0], 'contre-exemple': [0, -200], entiers: [-480, 0] }[kind];
        await page.mouse.move(gx, gy);
        await page.mouse.down();
        await page.mouse.move(gx + dx * scale, gy + dy * scale, { steps: 8 });
        await page.mouse.up();
      }
      await page.waitForTimeout(200);
      w.check((await shown()) !== before, `the bench « ${kind} »: the scene answers his hand`);
      await w.shot(page, `64-fiche-lab-${k}-moved`);
      // the trap, shown: the scene says why it does not hold
      await page.locator('[data-kb-case]', { hasText: 'le piège' }).click();
      await page.waitForTimeout(200);
      w.check(
        /Seule l’enveloppe|ne prouve(nt)?\srien|rien\sprouver/.test(await said()),
        `the bench « ${kind} »: the trap is shown with its reason (${JSON.stringify((await said()).slice(0, 140))})`,
      );
      await w.shot(page, `65-fiche-lab-${k}-trap`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'coulisses') w.check(keys === 4, `the end: the four windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    await noCut('the whole lesson');
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      v.unread.length === 0,
      `voice: every line said had its text on screen to light up (${v.unread.join(' ') || 'all'})`,
    );
    w.check(v.stale.length === 0, `voice: no stale clip (${v.stale.join(' ') || 'none'})`);
    console.log(`voice: ${v.misses.length} card texts without a line${v.misses.map((t) => `\n  « ${t} »`).join('')}`);
    console.log(`voice: ${v.untimed?.length ?? '?'} lines without timings: ${(v.untimed ?? []).join(' ')}`);
  }

  // ── a TEACHER opens each stage straight from the map (lessonEntry.teacherInWorld), with the real button ──
  {
    const { page: tp } = await w.teacher({ uid: 9631, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['coulisses', 'repetition', 'defi', 'final']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'coulisses') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-ts-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of a former world opens NO world — the lesson's home
  for (const word of ['reglable', 'dalles']) {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=${word}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, `?monde=${word} opens no former world: the lesson’s home`);
    // the home is not a world: a plain picture, its own walk (`lesson-doors.mjs`) checks that screen
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world-${word}.png` });
  }
});
