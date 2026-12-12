// THE WALK OF « L’ouverture du skatepark » (`skate-park`, lesson `equation-x-carre-egal-a`): played on a running vite of
// this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text
// under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no
// voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a
// student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure
// play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: the laser slid up its post, a plot carried from the stock and others clicked on the axis
// (one off the height first, a second at the bottom refused); the saw slid to 3 m first (the piece laid end to end, then
// into the outline: not a square), then its rail clicked at 4 m; the tape pulled to the corner; a stroke that is not a
// diagonal, then a diagonal, a plate clicked; four triangles carried (one that does not fit first) and turned by a
// click; the tape along the tilted side, the loupe; the stick swung right (twice: told), the left clicked; plates of
// 1 m² carried and clicked into Hugo's square; the pallet dealt with the strip in (refused), the strip to the skip, the
// first round of tiles clicked; the laser on the park's plan, a plot counted from the centre (told), one clicked.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/skate-park.mjs <outDir>   [SP_FROM=<place>] [SP_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'equation-x-carre-egal-a';
const CHAPTER = 'nombres_calculs';
const w = createWalk('skate-park');

await w.run(async () => {
  const { page } = await w.student({ uid: 9600, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__spLong) return;
      window.__spLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__spLong.seen += 1;
        if (lines > 4) window.__spLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
      };
      new MutationObserver(() => requestAnimationFrame(measure)).observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
      });
    });
  await watchCard();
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
    // the brevet page and Zéro's verdict are read TOGETHER: neither lies on the other (a page with a table is tall)
    const gap = await page.evaluate(() => {
      const say = document.querySelector('[data-k2-say]');
      const sheet = document.querySelector('.k2-copy--scene');
      if (!say?.classList.contains('is-on') || !sheet?.offsetParent) return null;
      const s = say.getBoundingClientRect();
      const c = sheet.getBoundingClientRect();
      const apart = Math.max(c.left - s.right, s.left - c.right, c.top - s.bottom, s.top - c.bottom);
      return Math.round(apart);
    });
    if (gap !== null) w.check(gap >= 0, `${where}: the page and Zéro's card do not overlap (${gap} px apart)`);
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
      const at = await page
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
      if (at === 'end') break;
      const r = await page.evaluate(() => window.__k2.right());
      if (n === 0) {
        const wrong = r === 0 ? 1 : 0;
        await page.locator(`[data-k2-parcel="${wrong}"]`).click({ force: true });
        await until((i) => document.querySelector(`[data-k2-parcel="${i}"]`)?.classList.contains('is-wrong'), wrong);
        w.check(
          !(await page.locator(`[data-k2-parcel="${r}"]`).getAttribute('class')).includes('is-right'),
          `${where}: after a wrong parcel, the right one is not marked`,
        );
      }
      await page.locator(`[data-k2-parcel="${r}"]`).click({ force: true });
      await until((i) => window.__k2.right() !== i, r, 20000);
      n += 1;
    }
    w.check(n >= 1, `${where}: ${n} questions caught on parcels`);
  };

  const FROM = process.env.SP_FROM ?? '';
  const NOVOICE = Boolean(process.env.SP_NOVOICE);
  const ORDER = ['', 'bowl', 'atelier', 'street', 'rush', 'teacher'];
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
  /** Waits until the place's state passes `fn(s, arg)` (a pure function, sent as its source); on a timeout the error
   * names the wait and the state the place was in, and what Zéro said. */
  const placeState = (fn, arg, timeout = 30000) =>
    page
      .waitForFunction(
        ([src, a]) => {
          const s = document.querySelector('[data-k2-place]')?.spState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.spState?.() ?? null);
        throw new Error(
          `${err.message} — waiting for ${String(fn)}; state ${JSON.stringify(s)}; Zéro « ${await sayText()} »`,
        );
      });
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
  const drag = async (a, b) => mouseDrag(await pt(...a), await pt(...b));
  const clickAt = async (a) => page.mouse.click(...(await pt(...a)));
  const said = async (re, what) => {
    await page.waitForTimeout(350);
    const text = await sayText();
    w.check(re.test(text), `${what} (« ${text.slice(0, 90)} »)`);
  };
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .sp-q, .k2-q, .k2-copy, .sp-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  /** Zéro stands at his size in the place: as tall as a friend, never tiny. */
  const zeroSize = async (where) => {
    const r = await page.evaluate(() => {
      const z = document.querySelector('[data-k2-place] [data-sp-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-sp-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'bowl') {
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
      // the holes in the page's order: a typed box or a row of words (a word may be a number: « on divise par 2 »)
      const holes = page.locator('[data-k2-copy] input[data-k2-hole], [data-k2-copy] .k2-pick');
      let k = 0;
      for (const [i, r] of right.entries()) {
        const hole = holes.nth(i);
        if ((await hole.evaluate((n) => n.tagName)) === 'INPUT') {
          await hole.fill(wrong && k === 0 ? String(Number(r.replace(',', '.').replace('−', '-')) + 1) : r);
          k += 1;
        } else await hole.locator(`[data-k2-word="${r.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"]`).click();
      }
    };
    // the grip MOVES the page by what the hand moves — it never jumps (it was centred by a translation the drag erased)
    const grip = page.locator('.k2-copy--scene [data-k2-grip]');
    const boxOf = () => page.evaluate(() => document.querySelector('.k2-copy--scene').getBoundingClientRect().toJSON());
    const b0 = await boxOf();
    const g = await grip.boundingBox();
    await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
    await page.mouse.down();
    await page.mouse.move(g.x + g.width / 2 - 30, g.y + g.height / 2 + 12, { steps: 4 });
    const b1 = await boxOf();
    await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2, { steps: 4 });
    await page.mouse.up();
    const b2 = await boxOf();
    w.check(
      Math.abs(b1.x - b0.x + 30) <= 2 && Math.abs(b1.y - b0.y - 12) <= 2 && Math.abs(b2.x - b0.x) <= 2,
      `${where}: the grip moves the page with the hand (${Math.round(b1.x - b0.x)}, ${Math.round(b1.y - b0.y)}), and back`,
    );
    await fill(true);
    await btn('copy-check');
    await page.waitForTimeout(300);
    const first = page.locator('[data-k2-copy] input[data-k2-hole]').first();
    if (await first.count())
      w.check(
        (await first.evaluate((n) => n.classList.contains('is-no'))) &&
          (await first.inputValue()) !== right.find((r) => /^[-−]?[\d,.]+$/.test(r)),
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
    // the map: as a student, only the stops reached are open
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
      await page.locator('[data-k2-labhost] [data-ll-close]').first().click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    const hookText = await page.locator('[data-k2-card="hook"] svg').first().textContent();
    w.check(
      /1,8 m/.test(hookText) && /centre/.test(hookText),
      'the opening question: the big bowl is drawn with its centre and the height of 1,8 m',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-un');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    w.check(
      (await page.locator('[data-k2-revise]').count()) === 0 &&
        (await page.locator('[data-k2-revise-name]').count()) >= 1,
      'check-up: a topic to revise with no lesson built is named, not a dead button',
    );
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('bowl');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── the places' geometry (skatePark/field.js), in the scene's viewBox ──
  const bx = (x) => 480 + 190 * x; // the small bowl, 190 px a metre
  const by = (y) => 72 + 190 * (2.8 - y);
  const FLOOR = by(0);
  const LASER = (h) => [130, by(h ?? 0)];
  const STOCK = [880, 640];
  const pair = async (id, a, b) => {
    const fa = page.locator(`[data-k2-input="${id}-a"]:not([disabled])`).first();
    await fa.waitFor({ timeout: 90000 });
    await fa.fill(String(a));
    await page.locator(`[data-k2-input="${id}-b"]`).first().fill(String(b));
    await btn(`${id}-ok`);
  };
  const est = async (id) => {
    const b = page.locator(`[data-k2-btn^="${id}-"]`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };

  // ── « Le petit bowl »: the laser up its post, plots on the floor's axis ──
  if (from('bowl')) {
    await until(() => window.__k2.scene() === 'bowl', null, 60000);
    await placeState((s) => s.laser, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-bowl');
    await noCover('bowl');
    await dark('bowl');
    await zeroSize('bowl');
    // the laser slid up its post with the mouse: it stops on 1 m (a magnet)
    await drag(LASER(0), LASER(1));
    await placeState((s) => s.plot && s.h === 1);
    w.check(true, 'bowl: the laser slid by the hand to 1 m');
    // a plot off the height: grey, HIS place kept and told, the right one not given
    await clickAt([bx(0.5), FLOOR]);
    await placeState((s) => s.plots.some(([x, st]) => x === 0.5 && st === 'no'));
    await said(/0,5 m du centre/, 'bowl: a plot off the height is told by HIS place');
    await wrongNotFollowedByRight('bowl, a plot off the height', '−1');
    await w.shot(page, '12-bowl-wrong-plot');
    // a plot carried from the stock with the mouse, one clicked on the axis
    await drag(STOCK, [bx(1), FLOOR - 14]);
    await placeState((s) => s.plots.some(([x, st]) => x === 1 && st === 'ok'));
    await clickAt([bx(-1), FLOOR]);
    await placeState((s) => s.plots.some(([x, st]) => x === -1 && st === 'ok'));
    await w.shot(page, '13-bowl-two-plots');
    // 1,69 m typed, its two plots clicked
    await answer('bo-laser-1m69', '1,69');
    await placeState((s) => s.plot && s.h === 1.69);
    await clickAt([bx(1.3), FLOOR]);
    await clickAt([bx(-1.3), FLOOR]);
    // the bottom: one plot, a second refused
    await answer('bo-laser-0', '0');
    await placeState((s) => s.plot && s.h === 0);
    await clickAt([bx(0), FLOOR]);
    await placeState((s) => s.plots.some(([x, st]) => x === 0 && st === 'ok'));
    await page.waitForTimeout(600);
    await clickAt([bx(0.4), FLOOR]);
    await said(/un seul point/, 'bowl: a second plot at the bottom is refused');
    await w.shot(page, '14-bowl-bottom');
    // the grid: the laser under the floor, a plot tried, nothing touched
    await answer('bo-laser-m0m3', '-0,3');
    await placeState((s) => s.plot && s.h === -0.3);
    await clickAt([bx(0.6), FLOOR]);
    await w.shot(page, '15-bowl-grid');
    await reason('bo-dire1', true);
    await reason('bo-dire2', true);
    // PRÉVOIR: 0,81 m — 1 announced, the laser runs and shows 2, another height comes (the right count not said)
    await est('bo-est-0');
    await answer('bo-pred-0', 1);
    await said(/Tu as annoncé 1/, 'bowl: a prediction missed is told by HIS number');
    await wrongNotFollowedByRight('bowl, a prediction', '2 points');
    await placeState((s) => s.count && s.count.seen === 2, null, 10000);
    await w.shot(page, '16-bowl-prediction');
    await est('bo-est-1');
    await answer('bo-pred-1', 0);
    await reason('bo-why', true);
    // the reverse: a plot at −0,7, its height typed (a wrong height first)
    await wrongThenRight('bo-reverse', '1,4', '0,49', 'bowl, the reverse', '0,49');
    // the quarter-pipe: two places announced — the ghost in the air beside the ramp
    await answer('bo-quarter', 2);
    await said(/dans le vide/, 'bowl: the second place is shown in the air beside the ramp');
    await page.waitForTimeout(500);
    await w.shot(page, '17-bowl-quarter');
    await answer('bo-quarter', 1);
    await reason('bo-malik', true);
    await wrongThenRight('bo-malik-count', 1, 0, 'bowl, Malik', 'aucun');
    await copy('bowl', '18-bowl-copy');
    if (!NOVOICE) await noCut('bowl');
  }

  // ── « L’atelier »: a plate sawn into a square deck, two plates into a square of 2 m², the stick on the plan ──
  if (from('atelier')) {
    if (FROM !== 'atelier') await ride('atelier');
    await until(() => window.__k2.scene() === 'atelier', null, 60000);
    await placeState((s) => s.view === 'deck', null, 60000);
    await page.waitForSelector('[data-sp-handle="saw"].is-live', { timeout: 60000 });
    await w.shot(page, '20-atelier');
    await noCover('atelier');
    await dark('atelier');
    await zeroSize('atelier');
    // the saw slid with the mouse to 3 m: the piece of 5 m carried back beside it, then into the outline — not a square
    await drag([912, 66], [380, 66]);
    await placeState((s) => s.cut === 3);
    await drag([636, 200], [660, 230]);
    await said(/pas un carré/, 'atelier: the piece laid end to end makes the plate again');
    await drag([636, 200], [330, 400]);
    await said(/pas un carré/, 'atelier: a cut off the middle does not fill the outline');
    await wrongNotFollowedByRight('atelier, a cut off the middle', '4 m');
    await w.shot(page, '21-atelier-wrong-cut');
    // a new plate: the rail clicked at 4 m, the piece clicked into the outline
    await placeState((s) => s.cut === null, null, 20000);
    await page.waitForSelector('[data-sp-handle="saw"].is-live', { timeout: 20000 });
    await clickAt([480, 66]);
    await placeState((s) => s.cut === 4);
    await clickAt([686, 200]);
    await placeState((s) => s.at === 'square');
    // the tape pulled along the deck's side to its corner
    await placeState((s) => s.tape !== null, null, 20000);
    await drag([110, 78], [480, 78]);
    await placeState((s) => s.tape === 4);
    await w.shot(page, '22-atelier-deck');
    // two plates of 1 m²: a stroke that is not a diagonal, then a diagonal by the mouse, one clicked
    await placeState((s) => s.view === 'zoom', null, 30000);
    await page.waitForSelector('.sp-plate.is-live', { timeout: 30000 });
    await drag([104, 184], [296, 194]);
    await said(/coin au coin opposé/, 'atelier: a stroke that is not a diagonal cuts nothing');
    await drag([104, 184], [296, 376]);
    await placeState((s) => s.plates[0] === 'tlbr');
    await clickAt([200, 480]);
    await placeState((s) => s.tris.length === 4);
    await w.shot(page, '23-atelier-triangles');
    const cent = (box, corner) => {
      const [x, y] = box;
      const c = { tl: [x, y], tr: [x + 200, y], br: [x + 200, y + 200], bl: [x, y + 200] };
      const opp = { tl: ['tr', 'bl'], tr: ['tl', 'br'], br: ['tr', 'bl'], bl: ['tl', 'br'] }[corner];
      const p = [c[corner], c[opp[0]], c[opp[1]]];
      return [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
    };
    const SEAT = { ne: [[620, 180], 'bl'], nw: [[420, 180], 'br'], se: [[620, 380], 'tl'], sw: [[420, 380], 'tr'] };
    const seatAt = (id) => cent(...SEAT[id]);
    // a triangle whose right angle is not at the centre glides back
    await drag(cent([100, 180], 'bl'), seatAt('se'));
    await said(/angle droit/, 'atelier: a triangle that does not fit there glides back');
    await w.shot(page, '24-atelier-fit-no');
    await drag(cent([100, 180], 'bl'), seatAt('ne'));
    await drag(cent([100, 180], 'tr'), seatAt('sw'));
    // the second plate's tr half first: once bl is turned to tl, the two halves overlap and tr lies on top
    await clickAt(cent([100, 380], 'tr')); // tr → br
    await placeState((s) => s.tris.some((t) => t.id === 't1tr' && t.corner === 'br'));
    await drag(cent([100, 380], 'br'), seatAt('nw'));
    await placeState((s) => s.tris.some((t) => t.id === 't1tr' && t.seat === 'nw'));
    await clickAt(cent([100, 380], 'bl')); // a quarter turn: bl → tl
    await placeState((s) => s.tris.some((t) => t.id === 't1bl' && t.corner === 'tl'));
    await drag(cent([100, 380], 'tl'), seatAt('se'));
    await placeState((s) => s.tris.every((t) => t.seat));
    // the tape along the new square's side: the loupe between 1,41 and 1,42
    await placeState((s) => s.tape !== null, null, 20000);
    await drag([420 + 28.3, 380 - 28.3], [620, 180]);
    await page.waitForSelector('[data-sp-loupe]', { timeout: 10000 });
    await w.shot(page, '25-atelier-root-two');
    // the plan: the stick swung to the right by the mouse, again to the right (told), then the left clicked
    await placeState((s) => s.view === 'plan' && s.stick === 90 && s.stickLive, null, 60000);
    await page.waitForTimeout(600);
    await drag([380, 337], [640, 600]);
    await placeState((s) => s.marks.length === 1);
    await drag([380 + 283, 620], [650, 600]);
    await said(/autre côté/, 'atelier: the same side again is told');
    await clickAt([120, 610]);
    await placeState((s) => s.marks.length === 2);
    await w.shot(page, '26-atelier-plan');
    await reason('at-dire1', true);
    await reason('at-dire2', true);
    // PRÉVOIR: 7 m² — 3 and 4 announced (3² = 9 already passes 7), the tape runs, another deck comes
    await est('at-est-0');
    await pair('at-pred-0', 3, 4);
    await said(/c’est déjà plus que 7/, 'atelier: an interval too high is told by HIS number');
    await placeState((s) => s.deal && s.deal.run, null, 10000);
    await w.shot(page, '27-atelier-prediction');
    await est('at-est-1');
    await pair('at-pred-1', 4, 5);
    await reason('at-exact-1', true);
    await wrongThenRight('at-reverse', 5, '6,25', 'atelier, the reverse', '6,25');
    // Hugo's square: a plate carried by the mouse, three clicked
    await placeState((s) => s.view === 'double', null, 30000);
    await page.waitForSelector('[data-sp-piece="unit"]', { timeout: 30000 });
    await drag([640, 260], [220, 260]);
    await placeState((s) => s.laid === 1);
    for (let k = 0; k < 3; k += 1) await clickAt([640, 260]);
    await placeState((s) => s.laid === 4);
    await w.shot(page, '28-atelier-double');
    await reason('at-double', true);
    await reason('at-malik', true);
    await pair('at-both', 4, 4);
    await said(/deux fois le même/, 'atelier: the same number twice is told');
    await pair('at-both', 4, -4);
    await copy('atelier', '29-atelier-copy');
    if (!NOVOICE) await noCut('atelier');
  }

  // ── « La zone street »: the strip to the skip, the pallet dealt into the frames ──
  if (from('street')) {
    if (FROM !== 'street') await ride('street');
    await until(() => window.__k2.scene() === 'street', null, 60000);
    await placeState((s) => s.k === 6 && s.stripIn && s.stripLive, null, 60000);
    await page.waitForSelector('[data-sp-piece="strip"]', { timeout: 60000 });
    await w.shot(page, '30-street');
    await noCover('street');
    await dark('street');
    await zeroSize('street');
    // the pallet dealt with the strip still in: refused, told what it would share
    await drag([785, 405], [340, 330]);
    await said(/partagé aussi la bande/, 'street: dealing with the strip in is told');
    await w.shot(page, '31-street-strip-in');
    await drag([340, 535], [785, 175]);
    await placeState((s) => !s.stripIn && s.pallet === 54, null, 10000);
    await drag([785, 405], [340, 330]);
    await placeState((s) => s.round, null, 10000);
    // the first round by his hand: a frame clicked twice is told
    const frame = (i) => [95 + (i % 3) * 170 + 75, 120 + Math.floor(i / 3) * 170 + 75];
    await clickAt(frame(0));
    await clickAt(frame(0));
    await said(/déjà son carreau/, 'street: a frame given twice in a round is told');
    for (let i = 1; i < 6; i += 1) await clickAt(frame(i));
    await placeState((s) => s.piles.every((n) => n === 9), null, 10000);
    await w.shot(page, '32-street-dealt');
    await wrongThenRight('st-area-six', 54, 9, 'street, x² of the six modules', '= 9');
    await placeState((s) => s.view === 'true' && s.a === 9);
    await w.shot(page, '33-street-true');
    // four modules: the strip and the pallet clicked
    await placeState((s) => s.k === 4 && s.stripIn && s.stripLive, null, 30000);
    await clickAt([340, 535]);
    await placeState((s) => !s.stripIn, null, 10000);
    await page.waitForTimeout(800);
    await clickAt([785, 405]);
    await answer('st-area-four', 4);
    await reason('st-dire1', true);
    await reason('st-dire2', true);
    // PRÉVOIR: 5x² + 6 = 86 — 17 announced, the floor laid with HIS x², the pallet falls short
    await est('st-est-0');
    await answer('st-pred-0', 17);
    await said(/il faut 91 carreaux/, 'street: a prediction missed is told by HIS number');
    await wrongNotFollowedByRight('street, a prediction', '16');
    await w.shot(page, '34-street-prediction');
    await est('st-est-1');
    await answer('st-pred-1', 4);
    await reason('st-why', true);
    await wrongThenRight('st-reverse', 60, 67, 'street, the reverse', '67');
    // the trap: the strip larger than the floor — the pallet under zero
    await placeState((s) => s.k === 4 && s.stripIn && s.stripLive, null, 30000);
    await drag([340, 535], [785, 175]);
    await placeState((s) => s.pallet === -4, null, 10000);
    await w.shot(page, '35-street-trap');
    await wrongThenRight('st-trap', 2, 0, 'street, the trap', 'aucune');
    // the park's plan: the laser slid by the mouse, a plot typed from the centre (told), one clicked, one typed
    await placeState((s) => s.view === 'shift' && s.h === 0, null, 30000);
    await drag([140, 550], [140, 130 + 150 * (2.8 - 0.81)]);
    await placeState((s) => s.h === 0.81);
    await answer('st-shift-1', '0,9');
    await said(/depuis le centre/, 'street: a plot counted from the bowl’s centre is told');
    await clickAt([180 + 150 * 1.1, 550]);
    await placeState((s) => s.plots.some(([x, st]) => x === 4.1 && st === 'ok'));
    await answer('st-shift-2', '5,9');
    await placeState((s) => s.plots.filter(([, st]) => st === 'ok').length === 2);
    await w.shot(page, '36-street-shift');
    await reason('st-malik', true);
    await wrongThenRight('st-malik-a', 24, 9, 'street, Malik', '= 9');
    await pair('st-both', 3, -3);
    await copy('street', '37-street-copy');
    if (!NOVOICE) await noCut('street');
  }

  if (from('rush')) {
    if (FROM !== 'rush') await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '60-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`, k === 0);
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    await w.shot(page, '60b-rush-problem');
    await noCover('the last round, the problem');
    await copy('the last round', '61-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    if (!FROM) {
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
      w.check(
        /3/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (x = 3 or x = −3)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'bowl' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own objects — the laser on the bowl, the deck's corner, the strip and the
    // pallet — moved by hand, pressed and typed
    const benchText = () =>
      page.evaluate(() =>
        ['[data-kb-formula]', '[data-kb-scene]', '[data-kb-say]']
          .map((q) => document.querySelector(q).textContent)
          .join(),
      );
    const pull = async (sel, dx, dy) => {
      const b = await page.locator(sel).first().boundingBox();
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y + dy, { steps: 8 });
      await page.mouse.up();
    };
    const press =
      (...ids) =>
      async () => {
        for (const id of ids) await page.locator(`[data-kb-scene] [data-press="${id}"]`).first().click();
      };
    const type = (hook, n) => async () => {
      await page.fill(`[${hook}]`, n);
      await page.press(`[${hook}]`, 'Enter');
    };
    const BENCHES = [
      [
        'combien',
        [
          ['the laser pulled down the post', () => pull('[data-drag="laser"]', 0, 40)],
          ['typing 0', type('data-sp-lab-a', '0')],
        ],
      ],
      [
        'racines',
        [
          ['the corner of the deck pulled', () => pull('[data-drag="corner"]', 30, 30)],
          ['typing 10', type('data-sp-lab-a', '10')],
        ],
      ],
      [
        'ramener',
        [
          ['the strip taken out', press('out')],
          ['the pallet dealt', press('deal')],
          ['four modules typed', type('data-sp-lab-k', '4')],
          ['a pallet of 46 typed', type('data-sp-lab-c', '46')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-sp-lab="${kind}"] [data-kb-scene] [data-drag], [data-sp-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-sp-lab] [data-kb-formula] .katex').count()) >= 1,
          `fiche bench ${kind}: ${what} changes what it says`,
        );
        was = now;
      }
      w.check(
        (await page.locator('.kb__quest.is-won').count()) === 1,
        `fiche bench ${kind}: its challenge is won by his hand`,
      );
      await w.shot(page, `63-fiche-lab-${kind}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'bowl') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__spLong && { seen: window.__spLong.seen, long: [...window.__spLong.long] },
    );
    w.check(
      card?.seen > 50 && card.long.length === 0,
      `Zéro's card: four lines at most (${card?.seen} texts measured)${card?.long.length ? ` — ${card.long.join(' | ')}` : ''}`,
    );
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
    const { page: tp } = await w.teacher({ uid: 9601, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['bowl', 'atelier', 'street']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'bowl') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-sp-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
    // a place left by the map says nothing more: its plans die with it (kit2d/dom.js › createTurns)
    const stop = async (id) => {
      await tp.locator('[data-k2-map]').click();
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
    };
    await stop('bowl');
    await tp.waitForTimeout(250);
    await stop('street');
    const heard = await tp.evaluate(
      () =>
        new Promise((done) => {
          const said = new Set();
          const t = setInterval(() => said.add(document.querySelector('[data-k2-say-text]')?.textContent ?? ''), 100);
          setTimeout(() => {
            clearInterval(t);
            done([...said].filter(Boolean));
          }, 12000);
        }),
    );
    w.check(
      heard.length > 0 && !heard.some((x) => /petit bowl|plot|repères/i.test(x)),
      `a place left by the map says nothing more (${heard.length} sentences heard in the next one)`,
    );
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of its former world opens NO world — the lesson's home
  {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=reglable`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, '?monde=reglable opens no former world: the lesson’s home');
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world.png` });
  }
});
