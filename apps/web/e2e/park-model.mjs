// THE WALK OF « La maquette du parc » (`park-model`, lesson `representations-des-solides`): played on a running vite of this tree, the API doubled in the
// browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px, no raw formula). The
// rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is cut; a wrong answer is
// never followed by the right one shown; the map as a teacher (every stop) and as a student (the stops reached); the lab
// opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are kit2d's (Ligne Express's);
// the voice's words light up in the text shown for each line, and no line said has timings of another wording.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle: the
// owner could not move the hauban's pieces while a handle laid them, green; GAME_WORLD.md §0bis).
// Here: foam cubes carried from the pallet onto the site's grid (and one carried back), the phone slid round the build to
// another station, the coupe sheets carried onto the modules (one on the wrong module first); the abri's faces folded by
// their grips, the pyramid's loose triangle carried onto the carton's free sides (one of the wrong length first), the
// tipi's sector rolled by its grip; the estrade's receding edge pulled from its corner (at a wrong angle first), corners
// clicked, hidden edges dashed (a seen one first), a prediction's edge pulled to HIS length.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/park-model.mjs <outDir>   [MQ_FROM=<place>] [MQ_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'representations-des-solides';
const CHAPTER = 'espace_geometrie';
const w = createWalk('park-model');

await w.run(async () => {
  const { page } = await w.student({ uid: 9600, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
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

  const FROM = process.env.MQ_FROM ?? '';
  const NOVOICE = Boolean(process.env.MQ_NOVOICE);
  const ORDER = ['', 'blocs', 'patrons', 'affiche', 'rush', 'teacher'];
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
    await page.waitForSelector(`[data-k2-reasons="${id}"]`, { timeout: 90000 }).catch(async (e) => {
      // what held the step: Zéro's voice, the place's state (printed, then the walk stops as before)
      const why = await page.evaluate(() => ({
        voice: window.__k2.voice?.(),
        state: document.querySelector('[data-k2-place]')?.mqState?.(),
      }));
      console.log(`reason ${id} never came: ${JSON.stringify(why).slice(0, 900)}`);
      throw e;
    });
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
    }
    await page.evaluate((id) => document.querySelector(`[data-k2-reasons="${id}"]`).k2Right.click(), id);
  };
  /** Waits until the place's state passes `fn(s, arg)`; on a timeout the error names the state and what Zéro said. */
  const placeState = (fn, arg, timeout = 30000) =>
    page
      .waitForFunction(
        ([src, a]) => {
          const s = document.querySelector('[data-k2-place]')?.mqState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.mqState?.() ?? null);
        throw new Error(
          `${err.message} — waiting for ${String(fn)}; state ${JSON.stringify(s)}; Zéro « ${await sayText()} »`,
        );
      });
  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.mqState?.() ?? null);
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
  /** The centre of a node of the place, on the screen (waits until it is there). */
  const centre = async (sel) => {
    await page.waitForSelector(`[data-k2-place] ${sel}`, { state: 'attached', timeout: 60000 });
    return page.evaluate((sel) => {
      const r = document.querySelector(`[data-k2-place] ${sel}`).getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    }, sel);
  };
  const clickNode = async (sel) => {
    const [x, y] = await centre(sel);
    await page.mouse.click(x, y);
  };
  /** A piece CARRIED with the mouse (kit2d's carry: the piece keeps where the hand took it): pressed at `press`, so
   * that its anchor `anchor` lands on `target` (points of the viewBox). */
  const carryVb = async (anchor, press, target) => {
    await mouseDrag(await pt(...press), await pt(target[0] + press[0] - anchor[0], target[1] + press[1] - anchor[1]));
    await page.waitForTimeout(450);
  };
  /** Zéro's card says `re` (within 5 s: an animation may run before the verdict). */
  const said = async (re, what) => {
    await page.waitForTimeout(350);
    let text = await sayText();
    for (let i = 0; i < 25 && !re.test(text); i += 1) {
      await page.waitForTimeout(200);
      text = await sayText();
    }
    w.check(re.test(text), `${what} (« ${text.slice(0, 90)} »)`);
  };
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .mq-q, .k2-q, .k2-copy')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'blocs') {
      await page.waitForTimeout(2500);
      await w.shot(page, '10-ride');
    }
    await page.evaluate(() => window.__k2.boost(4));
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 120000);
    if (to !== 'rush') await until((id) => window.__k2.scene() === id, to, 60000);
  };
  /** The brevet copy: a wrong first hole on purpose (marked, HIS value kept), then the right fill; then the window. */
  const copy = async (where, shotName, windows = 1) => {
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    const right = await page.evaluate(() => window.__k2.holes());
    w.check(right.length >= 3, `${where}: the copy has holes to fill (${right.length}: ${right.join(' | ')})`);
    const fill = async (wrong) => {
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
  const wrongThenRight = async (id, wrong, right, where) => {
    await answer(id, wrong);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight(where, right);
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
    const hookText = await page.locator('[data-k2-card="hook"]').first().textContent();
    w.check(/face/.test(hookText) && /dessus/.test(hookText), 'the opening question: the cabane’s front and top views');
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-pyramide');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('blocs');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « Les blocs du parc »: cubes carried onto the grid, the phone slid, the coupes hung on the modules ──
  if (from('blocs')) {
    // the site's geometry (field.js › GRID, cav 0,5 at 45°): the column (r, c) of height h lands a cube here
    const top = (r, c, h) => {
      const z = r + 0.5;
      return [300 + 96 * (c + 0.5 + 0.5 * z * Math.SQRT1_2), 640 - 96 * (h + 0.5 + 0.5 * z * Math.SQRT1_2)];
    };
    const PALLET = [850, 540];
    /** One cube from the pallet onto the column (r, c), carried with the mouse. */
    const put = async (r, c) => {
      const s = await state();
      const h = s.rows[r][c];
      await carryVb(PALLET, PALLET, top(r, c, h));
      await placeState((s, a) => s.rows[a[0]][a[1]] === a[2] + 1, [r, c, h], 10000);
    };
    await until(() => window.__k2.scene() === 'blocs', null, 60000);
    await placeState((s) => s.live, null, 60000);
    await w.shot(page, '11-blocs');
    await noCover('blocs');
    await dark('blocs');
    // the staircase 1-2-3 in the front row, cube by cube from the pallet
    await put(0, 2);
    await put(0, 0);
    await w.shot(page, '12-blocs-first-cubes');
    // a top cube carried back to the pallet: it leaves, seen going
    {
      const at = top(0, 0, 0);
      await carryVb(at, at, PALLET);
      await placeState((s) => s.rows[0][0] === 0, null, 10000);
      w.check(true, 'blocs: a cube carried back to the pallet leaves the build');
    }
    await put(0, 0);
    await put(0, 1);
    await put(0, 1);
    await put(0, 2);
    await put(0, 2);
    await placeState((s) => !s.live && s.fits, null, 10000);
    await w.shot(page, '13-blocs-stair');
    // the muret: face 2-3-1, top 111 / 110 — the fewest first (8)
    await placeState((s) => s.live && s.cubes === 0, null, 90000);
    await w.shot(page, '14-blocs-muret');
    // the phone slid round the build to « dessus » with the mouse: its screen shows the top view
    await mouseDrag(await pt(444, 690), await pt(444, 160));
    await placeState((s) => s.station === 'dessus', null, 10000);
    w.check(true, 'blocs: the phone slid by the hand to the top station');
    for (const [r, c, n] of [
      [0, 0, 2],
      [0, 1, 3],
      [0, 2, 1],
      [1, 0, 1],
      [1, 1, 1],
    ])
      for (let k = 0; k < n; k += 1) await put(r, c);
    await w.shot(page, '15-blocs-muret-built');
    // the fewest: 8, already — pressed; the most: pressed at 8 first (told), then built to 11
    await btn('bl-least');
    await page.locator('[data-k2-btn="bl-most"]').waitFor({ timeout: 60000 });
    await btn('bl-most');
    await said(/encore venir/, 'blocs: « the most » at 8 is told: a cube may still come');
    await wrongNotFollowedByRight('blocs, the most', '11');
    await put(1, 0);
    await put(1, 1);
    await put(1, 1);
    await placeState((s) => s.cubes === 11 && s.fits, null, 10000);
    await btn('bl-most');
    await w.shot(page, '16-blocs-most');
    // the coupes: one on the wrong module first (told by the module's own coupe), then each on its own
    await placeState((s) => s.coupeAt.length === 3 && s.coupeAt.every((c) => c[1] === 'free'), null, 90000);
    await w.shot(page, '17-blocs-coupes');
    {
      const s = await state();
      const [kind, , at] = s.coupeAt[0];
      const wrong = s.modulesAt.find((m) => m[1] !== kind);
      await carryVb(at, at, wrong[2]);
      await page.waitForTimeout(700);
      await said(/Coupé par le milieu/, 'blocs: a coupe on the wrong module is told by the module’s own coupe');
      await w.shot(page, '18-blocs-coupe-wrong');
      for (let i = 0; i < 3; i += 1) {
        const now = await state();
        const [k, , a] = now.coupeAt[i];
        const m = now.modulesAt.find((x) => x[1] === k);
        await carryVb(a, a, m[2]);
        await placeState((s2, j) => s2.coupeAt[j][1] === 'ok', i, 10000);
      }
    }
    await page.waitForTimeout(900);
    await w.shot(page, '19-blocs-coupes-open');
    await reason('bl-dire1', true);
    await reason('bl-dire2', true);
    // PRÉVOIR: a left view picked wrong first, the phone turned to « gauche »: told, a new heap; then right
    for (let k = 0; k < 2; k += 1) {
      await placeState((s) => s.picks && s.pick === null, null, 60000);
      const s = await state();
      const i = k === 0 ? s.picks.findIndex((p) => p !== 'right') : s.picks.indexOf('right');
      await clickNode(`[data-mq-pick="${i}"]`);
      await placeState((s2) => s2.phone, null, 10000);
      if (k === 0) await w.shot(page, '20-blocs-predict');
      await clickNode('[data-mq-station="gauche"]');
      await placeState((s2) => s2.station === 'gauche', null, 10000);
      if (k === 0) {
        await said(/ne voit pas ton dessin/, 'blocs: a left view missed is told: the phone does not see his drawing');
        await w.shot(page, '21-blocs-predict-miss');
      }
    }
    await reason('bl-why', true);
    // the reverse: the face view drawn square by square — one column too low first (told), then right
    await placeState((s) => Array.isArray(s.draw), null, 60000);
    await page.locator('[data-k2-btn="bl-draw"]').waitFor({ timeout: 60000 });
    for (const sq of ['0-2', '1-0', '2-0']) await clickNode(`[data-mq-square="${sq}"]`);
    await placeState((s) => s.draw.join() === '3,1,1', null, 10000);
    await btn('bl-draw');
    await said(/trop basse/, 'blocs: a column drawn too low is told');
    await w.shot(page, '22-blocs-reverse-wrong');
    await clickNode('[data-mq-square="2-1"]');
    await btn('bl-draw');
    await reason('bl-trap', true);
    await clickNode('[data-mq-station="dessus"]');
    await placeState((s) => s.station === 'dessus', null, 10000);
    await page.waitForTimeout(600);
    await w.shot(page, '23-blocs-trap-top');
    await reason('bl-arthur', true);
    await placeState((s) => s.live, null, 60000);
    await put(0, 0);
    await put(0, 1);
    await put(0, 1);
    await placeState((s) => s.fits && !s.live, null, 10000);
    await w.shot(page, '24-blocs-arthur');
    await copy('blocs', '25-blocs-copy');
    if (!NOVOICE) await noCut('blocs');
  }

  // ── « La table de découpe »: the abri folded, the pyramid's triangle hung, the tipi and the tunnel rolled ──
  if (from('patrons')) {
    if (FROM !== 'patrons') await ride('patrons');
    await until(() => window.__k2.scene() === 'patrons', null, 60000);
    await placeState((s) => s.live.length === 1, null, 60000);
    await w.shot(page, '30-patrons');
    await noCover('patrons');
    await dark('patrons');
    // the first roof lifted by its grip with the mouse (a real slide), then each face folded by a click on its grip
    for (const id of ['toitG', 'toitD', 'pignonAv', 'pignonAr']) {
      await placeState((s, a) => s.live[0] === a, id, 30000);
      if (id === 'toitG') {
        const g = await centre(`[data-mq-handle="${id}"] circle`);
        await mouseDrag(g, [g[0], g[1] - 70]);
        await placeState((s) => (s.angles.toitG ?? 0) > 5, null, 10000);
        w.check(true, 'patrons: the roof lifts about its hinge with the hand');
        await w.shot(page, '31-patrons-roof-lifted');
      }
      if ((await state()).live[0] === id) await clickNode(`[data-mq-handle="${id}"] circle`);
      await placeState((s, a) => s.live[0] !== a, id, 10000);
    }
    await placeState((s) => s.closed, null, 10000);
    await w.shot(page, '32-patrons-abri');
    // the pyramid: the loose triangle (glued by its base, 10 cm) on a slanted side first: told by the lengths
    await placeState((s) => s.view === 'pyr' && s.loose && s.slots, null, 60000);
    const LOOSE = [800, 560];
    const PRESS = [800, 590];
    const slot = async (id) => (await state()).slots.find((x) => x[0] === id)[1];
    await carryVb(LOOSE, PRESS, await slot('S-0'));
    await said(
      /ne se recollent pas/,
      'patrons: a triangle glued by a side of the wrong length is told by both lengths',
    );
    await w.shot(page, '33-patrons-wrong-length');
    await carryVb(LOOSE, PRESS, await slot('carre-W'));
    await placeState((s) => s.hung === 'carre-W' && s.closed, null, 20000);
    await w.shot(page, '34-patrons-pyramid');
    await btn('pa-again');
    await placeState((s) => !s.hung && !s.busy && s.loose, null, 20000);
    // the triangle turned (glued by its slanted side), then hung on the north triangle's free side
    await clickNode('[data-mq-piece="loose"]');
    await placeState((s) => s.loose?.glued === 'slant', null, 10000);
    await carryVb(LOOSE, PRESS, await slot('N-0'));
    await placeState((s) => s.hung === 'N-0' && s.closed, null, 20000);
    await w.shot(page, '35-patrons-pyramid-2');
    // the tipi rolled by its grip with the mouse; the tunnel by a click on its grip
    await placeState((s) => s.view === 'roll', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-mq-handle="tipi"]', { state: 'attached', timeout: 30000 });
    {
      const g = await centre('[data-mq-handle="tipi"] circle');
      const [a, b] = [await pt(0, 0), await pt(0, 170)];
      await mouseDrag(g, [g[0], g[1] - (b[1] - a[1])]);
      await placeState((s) => s.roll.tipi === 1, null, 10000);
      w.check(true, 'patrons: the tipi’s sector rolled by the hand');
    }
    await clickNode('[data-mq-handle="tunnel"] circle');
    await placeState((s) => s.roll.tunnel === 1, null, 10000);
    await w.shot(page, '36-patrons-rolled');
    await reason('pa-dire1', true);
    await reason('pa-dire2', true);
    // PRÉVOIR: « non » for the cross (it closes: told, another carton), then « non » for the strip (right)
    await btn('pa-est-0-non');
    await btn('pa-fold-0');
    await said(/Tu avais dit non/, 'patrons: a prediction missed is told by HIS answer');
    await w.shot(page, '37-patrons-predict-miss');
    await btn('pa-est-1-non');
    await btn('pa-fold-1');
    await reason('pa-why', true);
    await w.shot(page, '38-patrons-predict');
    // the reverse: a wrong length, then a wrong width (HIS roofs drawn), then right
    await wrongThenRight('pa-rev-l', 6, 13, 'patrons, the roof’s length');
    await wrongThenRight('pa-rev-w', 4, 5, 'patrons, the roof’s width');
    await w.shot(page, '39-patrons-reverse');
    await reason('pa-trap', true);
    await page.waitForTimeout(1200);
    await w.shot(page, '40-patrons-trap');
    await reason('pa-arthur', true);
    await copy('patrons', '41-patrons-copy');
    if (!NOVOICE) await noCut('patrons');
  }

  // ── « L’affiche en mairie »: receding edges pulled, hidden ones dashed ──
  if (from('affiche')) {
    if (FROM !== 'affiche') await ride('affiche');
    await until(() => window.__k2.scene() === 'affiche', null, 60000);
    await placeState((s) => s.handle?.live, null, 60000);
    await w.shot(page, '50-affiche');
    await noCover('affiche');
    await dark('affiche');
    const goal = (s, len) => [s.handle.at[0] + len * s.u * Math.SQRT1_2, s.handle.at[1] - len * s.u * Math.SQRT1_2];
    // the estrade: its edge pulled flat first (0°: told), then pulled with the mouse to 45° and 2 cm
    {
      const s = await state();
      await mouseDrag(await pt(...s.handle.at), await pt(s.handle.at[0] + 80, s.handle.at[1]));
      await said(/veut 45°/, 'affiche: an edge pulled flat is told by HIS length and angle');
      await w.shot(page, '51-affiche-pull-wrong');
      const s2 = await state();
      await mouseDrag(await pt(...s2.handle.his), await pt(...goal(s2, 2)));
      await placeState((x) => !x.handle, null, 10000);
      w.check(true, 'affiche: the receding edge pulled by the hand to 45° and half the depth');
    }
    const corners = async () => {
      await placeState((s) => s.corners.length > 0, null, 30000);
      for (;;) {
        const s = await state();
        if (!s.corners.length) break;
        await clickNode(`[data-mq-corner="${s.corners[0].id}"]`);
        await placeState((x, id) => !x.corners.some((c) => c.id === id), s.corners[0].id, 10000);
      }
    };
    const dashEdge = async (i) => {
      const s = await state();
      await page.mouse.click(...(await pt(...s.edgeAt[i])));
      await page.waitForTimeout(200);
    };
    /** The hidden edges dashed by clicks (a seen one first when asked, the ones of `skip` left). */
    const hide = async (id, { seenFirst = false, skip = [] } = {}) => {
      await page.locator(`[data-k2-btn="af-hide-${id}"]`).waitFor({ timeout: 60000 });
      const s = await state();
      if (seenFirst) {
        const seen = [...Array(s.edges).keys()].find((i) => !s.hidden.includes(i));
        await dashEdge(seen);
        await said(/reste en trait plein/, `affiche: a seen edge clicked is told why it stays solid`);
        await w.shot(page, `52-affiche-${id}-seen`);
      }
      for (const i of s.hidden) if (!skip.includes(i)) await dashEdge(i);
      await placeState(
        (x, a) => a.every((i) => x.dash.includes(i)),
        s.hidden.filter((i) => !skip.includes(i)),
        10000,
      );
    };
    await corners();
    await hide('estrade', { seenFirst: true });
    await w.shot(page, '53-affiche-estrade-dashed');
    await btn('af-hide-estrade');
    // the abri: pulled by a click (the magnets), its left eave left solid first: the model tilted, then dashed
    await placeState((s) => s.cur === 'abri' && s.handle?.live, null, 60000);
    await clickNode('[data-mq-handle="pull"] circle');
    await corners();
    {
      const s = await state();
      const eave = s.ends.findIndex(([p, q]) => p[0] === 0 && q[0] === 0 && p[1] === 0 && q[1] === 0);
      w.check(s.hidden.includes(eave), 'affiche: the abri’s left eave is a hidden edge');
      await hide('abri', { skip: [eave] });
      await btn('af-hide-abri');
      await said(/tourne le dos/, 'affiche: the left eave left solid: the gable shows the left roof turning its back');
      await w.shot(page, '54-affiche-abri-tilt');
      await dashEdge(eave);
      await btn('af-hide-abri');
    }
    // the pyramid: its four lateral edges to the apex, a click on each corner; its hidden edges dashed
    await placeState((s) => s.cur === 'pyr' && s.corners.length === 4, null, 60000);
    await w.shot(page, '55-affiche-pyramid');
    await corners();
    await hide('pyr');
    await btn('af-hide-pyr');
    await reason('af-dire1', true);
    await reason('af-dire2', true);
    // PRÉVOIR: the bench's edge pulled to its full depth (3 cm: told, another module), then the cube's to 2 cm
    for (const [k, len] of [
      [0, 3],
      [1, 2],
    ]) {
      await page.locator(`[data-k2-btn^="af-est-${k}-"]`).first().waitFor({ timeout: 60000 });
      await page.locator(`[data-k2-btn^="af-est-${k}-"]`).first().click();
      await placeState((s) => s.handle?.live, null, 30000);
      const s = await state();
      await mouseDrag(await pt(...s.handle.at), await pt(...goal(s, len)));
      if (k === 0) {
        await said(/ne colle pas au vrai module/, 'affiche: a prediction missed is told by HIS edge');
        await w.shot(page, '56-affiche-predict-miss');
      }
    }
    await reason('af-why', true);
    await w.shot(page, '57-affiche-predict');
    await wrongThenRight('af-rev', 5, 7, 'affiche, the true depth');
    await reason('af-trap', true);
    await clickNode('[data-mq-corner="sq-fl"]');
    await placeState((s) => s.square, null, 10000);
    await w.shot(page, '58-affiche-trap');
    await reason('af-arthur', true);
    await copy('affiche', '59-affiche-copy');
    if (!NOVOICE) await noCut('affiche');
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
        /pentagonale/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (a prism on a pentagon)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'blocs' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: the blocks, the cartons, the poster — pressed, pulled and typed by his hand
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
        for (const id of ids) await page.locator(`[data-kb-scene] [data-press="${id}"]`).last().click();
      };
    const type = (id, n) => async () => {
      await page.fill(`[data-kb-in="${id}"]`, n);
      await page.press(`[data-kb-in="${id}"]`, 'Enter');
    };
    const BENCHES = [
      [
        'vues',
        [
          ['a column raised', press('cell:0')],
          ['a column raised past 4: it goes back to 0', press('cell:2', 'cell:2')],
          ['a cube put behind', press('cell:3')],
        ],
      ],
      [
        'patron',
        [
          ['another carton', press('next')],
          ['folded by its grip', () => pull('[data-kb-scene] [data-drag="fold"]', 0, -400)],
        ],
      ],
      [
        'cavaliere',
        [
          ['the receding edge pulled', () => pull('[data-kb-scene] [data-drag="end"]', 30, -20)],
          ['a coefficient of 0,75 typed', type('k', '0,75')],
          ['another solid', press('solid')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      if (k === 0) await page.locator('[data-k2-end-key]').nth(k).click();
      else await page.click(`[data-k2-tab="${kind}"]`);
      await page
        .waitForSelector(
          `[data-mq-lab="${kind}"] [data-kb-scene] [data-drag], [data-mq-lab="${kind}"] [data-kb-scene] [data-press]`,
          {
            state: 'attached',
            timeout: 15000,
          },
        )
        .catch(async (err) => {
          await w.shot(page, `63-fiche-lab-${kind}-missing`);
          const seen = await page.evaluate(() => ({
            labs: [...document.querySelectorAll('[data-mq-lab]')].map((n) => n.getAttribute('data-mq-lab')),
            tabs: [...document.querySelectorAll('[data-k2-tab]')].map(
              (n) => `${n.getAttribute('data-k2-tab')}:${n.className}`,
            ),
          }));
          throw new Error(`${err.message} — ${JSON.stringify(seen)}`);
        });
      w.check(
        (await page.locator('.kb__quest.is-won').count()) === 0,
        `fiche bench ${kind}: its challenge is not won at its opening`,
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(now !== was, `fiche bench ${kind}: ${what} changes what it says`);
        was = now;
      }
      w.check(
        (await page.locator('.kb__quest.is-won').count()) >= 1,
        `fiche bench ${kind}: a challenge is won by his hand`,
      );
      await w.shot(page, `63-fiche-lab-${kind}`);
    }
    if (keys) {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'blocs') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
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
  }

  // ── a TEACHER opens each stage straight from the map ──
  {
    const { page: tp } = await w.teacher({ uid: 9601, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['blocs', 'patrons', 'affiche']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'blocs') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-mq-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }
});
