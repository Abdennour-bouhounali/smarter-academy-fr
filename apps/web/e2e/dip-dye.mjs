// THE WALK OF « Le totem au trempé » (`dip-dye`, lesson `sections-planes`): played on a running vite of this tree, the
// API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px, no
// raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is cut; a
// wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a student (the stops
// reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are kit2d's;
// the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: the clamp's rack lowered (2 → 3 → 4 cm), the hinge's dial turned (30°, 45°, 60°), laid
// back to 0 for the cylinder, the rack set to the millimetre for the square trace; the ball's rod and the point M slid
// along its edge to the glaze; the stamp carried onto the pyramid's base (refused on a full cell, on the second row),
// then clicked; the points' gauge; M slid past D (told), M and N set, the hidden sides clicked into dashes.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/dip-dye.mjs <outDir>   [DY_FROM=<place>] [DY_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'sections-planes';
const CHAPTER = 'espace_geometrie';
const w = createWalk('dip-dye');

await w.run(async () => {
  const { page } = await w.student({ uid: 9640, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__dyLong) return;
      window.__dyLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__dyLong.seen += 1;
        if (lines > 4) window.__dyLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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

  const FROM = process.env.DY_FROM ?? '';
  const NOVOICE = Boolean(process.env.DY_NOVOICE);
  const ORDER = ['', 'bac', 'email', 'pointes', 'totem', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click({ timeout: 20000 }).catch(async (err) => {
      await w.shot(page, `stuck-${id}`);
      throw err;
    });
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
  /** Waits until the place's state passes `fn(s, arg)`; on a timeout the error names the state and what Zéro said. */
  const placeState = (fn, arg, timeout = 30000) =>
    page
      .waitForFunction(
        ([src, a]) => {
          const s = document.querySelector('[data-k2-place]')?.dyState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.dyState?.() ?? null);
        throw new Error(
          `${err.message} — waiting for ${String(fn)}; state ${JSON.stringify(s)}; Zéro « ${await sayText()} »`,
        );
      });
  const stateNow = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.dyState?.() ?? null);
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
  /**
   * A REAL drag (page.mouse) from one point of the scene to another; when `ok(state)` is given and not met at the end,
   * the hand, still down, feels around the target a screen pixel at a time (a step of a millimetre is under 2 px).
   */
  const drag = async (a, b, ok = null) => {
    const p0 = await pt(...a);
    const p1 = await pt(...b);
    await page.mouse.move(p0[0], p0[1]);
    await page.mouse.down();
    await page.mouse.move(p1[0], p1[1], { steps: 14 });
    if (ok && !ok(await stateNow())) {
      for (const dy of [1, -1, 2, -2, 3, -3, 4, -4]) {
        await page.mouse.move(p1[0], p1[1] + dy);
        if (ok(await stateNow())) break;
      }
    }
    await page.mouse.up();
  };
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
      return [...document.querySelectorAll('.k2-dock, .k2-q, .k2-copy')]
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
      const z = document.querySelector('[data-k2-place] [data-dy-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-dy-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'bac') {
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
    // the grip MOVES the page by what the hand moves — it never jumps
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
  const est = async (id) => {
    const b = page.locator(`[data-k2-btn^="${id}-"]`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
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
      await page.locator('[data-k2-labhost] [data-ll-close]').first().click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    const hookText = await page.locator('[data-k2-card="hook"] svg').first().textContent();
    w.check(
      /15 cm/.test(hookText) && /25 cm/.test(hookText) && /10 cm/.test(hookText),
      'the opening question: the pyramid of 15 cm, 25 cm high, dipped 10 cm is drawn',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-10');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('bac');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « Le bac de peinture » (dipDye/field.js: the rack at x 64, 24 px a cm from y 470; the dial about (330, 150)) ──
  const rackY = (d) => 470 + d * 24;
  const dialAt = (deg) => [330 + 70 * Math.cos((deg * Math.PI) / 180), 150 - 70 * Math.sin((deg * Math.PI) / 180)];
  const rack = (d0, d1, ok) => drag([64, rackY(d0)], [64, rackY(d1)], ok);
  const dial = (a0, a1) => drag(dialAt(a0), dialAt(a1));
  if (from('bac')) {
    await until(() => window.__k2.scene() === 'bac', null, 60000);
    await page.waitForSelector('[data-k2-btn="ba-dip"]:not([disabled])', { timeout: 90000 });
    await page.waitForTimeout(300);
    await w.shot(page, '11-bac');
    await noCover('bac');
    await dark('bac');
    await zeroSize('bac');
    await btn('ba-dip');
    await placeState((s) => s.hole === 'rectangle' && !s.dipping && s.rack, null, 60000);
    await w.shot(page, '12-bac-first-dip');
    // the same depth again: refused
    await btn('ba-dip');
    await said(/profondeur|déjà/i, 'bac: the same depth again is told');
    await rack(2, 3, (s) => s.d === 3);
    await placeState((s) => s.d === 3);
    w.check(true, 'bac: the rack lowered by the hand to 3 cm');
    await btn('ba-dip');
    await placeState((s) => s.log === 2 && !s.dipping && s.rack, null, 30000);
    await rack(3, 4, (s) => s.d === 4);
    await btn('ba-dip');
    await placeState((s) => s.log === 3 && !s.dipping, null, 30000);
    await w.shot(page, '13-bac-three-depths');
    await btn('ba-stand');
    await placeState((s) => s.phase === 'tilt' && s.dial, null, 60000);
    // flat: refused; then three tilts turned by the hand on the dial
    await btn('ba-tilt');
    await said(/plat|pench/i, 'bac: a dip still flat is told');
    for (const [a0, a1] of [
      [0, 30],
      [30, 45],
      [45, 60],
    ]) {
      await placeState((s) => s.dial && !s.dipping, null, 60000);
      await dial(a0, a1);
      await placeState((s, a) => s.deg === a, a1, 5000);
      await btn('ba-tilt');
      await placeState((s) => !s.dipping && s.hole, null, 30000);
    }
    await w.shot(page, '14-bac-tilts');
    await btn('ba-cyl');
    await placeState((s) => s.phase === 'cyl' && s.dial && !s.dipping, null, 60000);
    await w.shot(page, '15-bac-cylinder-upright');
    await btn('ba-lay');
    await said(/couch|debout|axe/i, 'bac: the cylinder still upright is told');
    await dial(90, 0);
    await placeState((s) => s.deg === 0, null, 5000);
    await btn('ba-lay');
    await placeState((s) => s.rack && !s.dipping, null, 60000);
    await btn('ba-low');
    await said(/1|cm/i, 'bac: the clamp not at 1 cm is told');
    await rack(2, 1, (s) => s.d === 1);
    await btn('ba-low');
    await placeState((s) => s.phase === 'dire', null, 90000);
    await w.shot(page, '16-bac-lying');
    await reason('ba-dire1', true);
    await reason('ba-dire2', true);
    // PRÉVOIR: the face (11 × 5 typed), the cube by an edge (a square guessed: told), the cylinder upright (⌀ 4)
    await btn('ba-shape-0-rectangle');
    await answer('ba-pred-0-0', 11);
    await answer('ba-pred-0-1', 5);
    await reason('ba-why-0');
    await btn('ba-shape-1-carré');
    await placeState((s) => s.hole && !s.dipping && s.phase === 'predict', null, 30000);
    await page.waitForTimeout(600);
    await wrongNotFollowedByRight('bac, the cube by an edge', 'un rectangle');
    await w.shot(page, '17-bac-cube-guess');
    await reason('ba-why-1', true);
    await btn('ba-shape-2-disque');
    await answer('ba-pred-2-0', 4);
    await reason('ba-why-2');
    // VARIER: the square trace — the clamp lowered to the millimetre
    await placeState((s) => s.phase === 'square' && s.rack, null, 60000);
    await rack(0, 2, (s) => s.d === 2);
    await btn('ba-square');
    await placeState((s) => !s.dipping && s.hole === 'rectangle' && s.rack, null, 30000);
    await wrongNotFollowedByRight('bac, the square', '3,36');
    await w.shot(page, '18-bac-square-no');
    await rack(2, 3.36, (s) => Math.abs(s.d - 3.36) < 1e-6);
    await placeState((s) => Math.abs(s.d - 3.36) < 1e-6, null, 5000);
    w.check(true, 'bac: the clamp set by the hand to 3,36 cm');
    await btn('ba-square');
    await placeState((s) => s.hole === 'carré' && !s.dipping, null, 30000);
    await w.shot(page, '19-bac-square');
    await reason('ba-marius', true);
    await placeState((s) => s.hole === 'triangle', null, 60000);
    await w.shot(page, '20-bac-corner');
    await reason('ba-victor', true);
    await copy('bac', '21-bac-copy');
    if (!NOVOICE) await noCut('bac');
  }

  // ── « L'émaillage » (the bucket: the glaze at y 360, 12 px a cm, the ball's axis x 300; the rod at x 548) ──
  const ballAt = (R, u, deg) => {
    const cy = 360 + (u - R) * 12;
    const t = (deg * Math.PI) / 180;
    return [300 + R * 12 * Math.cos(t), cy - R * 12 * Math.sin(t)];
  };
  const meet = (R, u) => (Math.asin(-(R - u) / R) * 180) / Math.PI;
  const rodY = (d) => 360 + d * 12;
  const rod = (d0, d1) => drag([548, rodY(d0)], [548, rodY(d1)], (s) => s.d === d1);
  if (from('email')) {
    if (FROM !== 'email') await ride('email');
    await until(() => window.__k2.scene() === 'email', null, 60000);
    await page.waitForSelector('[data-k2-btn="em-dip"]:not([disabled])', { timeout: 90000 });
    await w.shot(page, '22-email');
    await noCover('email');
    await dark('email');
    await zeroSize('email');
    await btn('em-dip');
    await placeState((s) => s.m && !s.dipping, null, 60000);
    // M slid, first short of the glaze (told), then onto it
    await drag(ballAt(10, 4, 50), ballAt(10, 4, 10));
    await said(/émail/, 'email: M short of the glaze is told');
    await drag(ballAt(10, 4, 10), ballAt(10, 4, meet(10, 4)));
    await placeState((s) => !s.m, null, 10000);
    w.check(true, 'email: M slid by the hand onto the glaze');
    await w.shot(page, '23-email-ohm');
    await wrongThenRight('em-r', '9,17', 8, 'email, the depth for OH', '8');
    await placeState((s) => s.rod, null, 60000);
    await btn('em-mid');
    await said(/milieu/, 'email: a dip short of the middle is told');
    await rod(4, 10);
    await btn('em-mid');
    await placeState((s) => s.m && !s.dipping && s.d === 10, null, 60000);
    await drag(ballAt(10, 10, 50), ballAt(10, 10, 0));
    await placeState((s) => s.phase === 'dire', null, 90000);
    await w.shot(page, '24-email-deeper');
    await reason('em-dire1', true);
    await reason('em-dire2', true);
    // PRÉVOIR: a wrong radius (a new ball comes), then the right one
    await est('em-est-0');
    await answer('em-pred-0', 11);
    await page.waitForTimeout(500);
    await wrongNotFollowedByRight('email, a prediction', '12');
    await w.shot(page, '25-email-prediction');
    await est('em-est-1');
    await answer('em-pred-1', '7,5');
    // VARIER: the depth of a circle of 8 — 0 (told), 4, again 4 (told), 16
    await placeState((s) => s.phase === 'reverse' && s.rod, null, 60000);
    await btn('em-rev');
    await placeState((s) => s.rod && !s.dipping, null, 30000);
    await wrongNotFollowedByRight('email, the reverse', '16');
    await rod(0, 4);
    await btn('em-rev');
    await placeState((s) => s.rod && !s.dipping && s.d === 4, null, 30000);
    await btn('em-rev');
    await said(/déjà/, 'email: the same depth again is told');
    await rod(4, 16);
    await btn('em-rev');
    await placeState((s) => s.phase === 'trap', null, 60000);
    await w.shot(page, '26-email-two-depths');
    await reason('em-trap', true);
    await reason('em-victor', true);
    await copy('email', '27-email-copy');
    if (!NOVOICE) await noCut('email');
  }

  // ── « Les pointes » (the gauge at x 56, 15 px a cm from y 180; the base's cells on the panel at x 620, y 70) ──
  const gaugeY = (d) => 180 + d * 15;
  const gauge = (d0, d1) => drag([56, gaugeY(d0)], [56, gaugeY(d1)], (s) => s.d === d1);
  const cell = (a, cells, i, j) => {
    const c = (a * 20) / cells;
    return [785 - (a * 20) / 2 + (i + 0.5) * c, 230 - (a * 20) / 2 + (j + 0.5) * c];
  };
  const STAMP = [785, 442];
  if (from('pointes')) {
    if (FROM !== 'pointes') await ride('pointes');
    await until(() => window.__k2.scene() === 'pointes', null, 60000);
    await page.waitForSelector('[data-k2-btn="po-dip"]:not([disabled])', { timeout: 90000 });
    await w.shot(page, '28-pointes');
    await noCover('pointes');
    await dark('pointes');
    await zeroSize('pointes');
    await btn('po-dip');
    await placeState((s) => s.stamp && s.cells === 2, null, 60000);
    // the stamp carried by the hand onto a cell, then onto the same cell (refused), then clicked
    await drag(STAMP, cell(8, 2, 0, 0));
    await placeState((s) => s.laid === 1, null, 5000);
    await drag(STAMP, cell(8, 2, 0, 0));
    await said(/déjà|tampon/i, 'pointes: a stamp on a full cell is told');
    await w.shot(page, '29-pointes-stamp');
    for (let k = 0; k < 3; k += 1) await page.locator('[data-dy-layer="pieces"] [data-dy-piece="stamp"]').click();
    await placeState((s) => s.gauge && s.d === 0, null, 60000);
    await btn('po-depth-3');
    await said(/3/, 'pointes: the point not set at 3 cm is told');
    await gauge(0, 3);
    await btn('po-depth-3');
    await placeState((s) => s.stamp && s.cells === 4, null, 60000);
    await drag(STAMP, cell(8, 4, 0, 1));
    await said(/rang|ligne/i, 'pointes: a stamp off the first row is told');
    for (let k = 0; k < 4; k += 1) await page.locator('[data-dy-layer="pieces"] [data-dy-piece="stamp"]').click();
    await placeState((s) => s.gauge && s.d === 0, null, 60000);
    await w.shot(page, '30-pointes-rows');
    await gauge(0, 9);
    await btn('po-depth-9');
    await placeState((s) => s.phase === 'cone', null, 60000);
    await btn('po-cone');
    await wrongThenRight('po-cone-r', '2,4', '1,6', 'pointes, the cone', '1,6');
    await w.shot(page, '31-pointes-cone');
    await reason('po-dire1', true);
    await reason('po-dire2', true);
    await est('po-est-0');
    await answer('po-pred-0', 4);
    await page.waitForTimeout(500);
    await wrongNotFollowedByRight('pointes, a prediction', '3');
    await est('po-est-1');
    await answer('po-pred-1', 3);
    await placeState((s) => s.phase === 'reverse' && s.gauge, null, 60000);
    await btn('po-rev');
    await placeState((s) => s.gauge && !s.dipping, null, 30000);
    await gauge(0, 3);
    await btn('po-rev');
    await placeState((s) => s.phase === 'trap', null, 60000);
    await reason('po-trap', true);
    await reason('po-victor', true);
    await copy('pointes', '32-pointes-copy');
    if (!NOVOICE) await noCut('pointes');
  }

  // ── « L'affiche du totem » (the poster: A at (110, 568), 28 px a cm, the receding edge at 45° halved) ──
  const Mat = (am) => [110 + 28 * 0.5 * am * Math.SQRT1_2, 568 - 28 * 0.5 * am * Math.SQRT1_2];
  const Nat = (an) => [110, 568 - 28 * an];
  if (from('totem')) {
    if (FROM !== 'totem') await ride('totem');
    await until(() => window.__k2.scene() === 'totem', null, 60000);
    await placeState((s) => s.m && s.n, null, 90000);
    await w.shot(page, '33-totem');
    await noCover('totem');
    await dark('totem');
    await zeroSize('totem');
    // M slid past D (its true 13 cm laid on the receding edge: told), then to 8; N to 6 later
    await drag(Mat(2), Mat(13));
    await said(/D/, 'totem: M slid past D is told');
    await w.shot(page, '34-totem-past-d');
    await drag(Mat(10), Mat(8), (s) => s.am === 8);
    await placeState((s) => s.am === 8);
    await btn('to-par');
    await said(/AN|N/, 'totem: N not yet at 6 is told');
    await drag(Nat(2), Nat(6), (s) => s.an === 6);
    await placeState((s) => s.an === 6);
    await btn('to-par');
    await placeState((s) => s.drawn && s.dashing, null, 30000);
    // a seen side dashed (told), then the two hidden ones
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const M = Mat(8);
    const N = Nat(6);
    const M2 = [M[0] + 14 * 28, M[1]];
    const N2 = [N[0] + 14 * 28, N[1]];
    await clickAt(mid(N, N2));
    await placeState((s) => s.dash.includes('NN2'), null, 5000);
    await btn('to-dash');
    await said(/voit|vu/i, 'totem: a seen side dashed is told');
    await clickAt(mid(N, N2));
    await clickAt(mid(M, M2));
    await clickAt(mid(M, N));
    await placeState((s) => s.dash.join() === 'MM2,MN', null, 5000);
    await w.shot(page, '35-totem-dashed');
    await btn('to-dash');
    await wrongThenRight('to-mn', 14, 10, 'totem, MN', '10');
    await w.shot(page, '36-totem-mn');
    await reason('to-dire1', true);
    await reason('to-dire2', true);
    await est('to-pred-0');
    await est('to-pred-1');
    await placeState((s) => s.phase === 'reverse' && s.m, null, 60000);
    await drag(Mat(2), Mat(5), (s) => s.am === 5);
    await said(/MN/, 'totem: M not at its place is told by HIS MN');
    await drag(Mat(5), Mat(8), (s) => s.am === 8);
    await placeState((s) => s.phase === 'trap', null, 60000);
    await reason('to-trap', true);
    await reason('to-victor', true);
    await copy('totem', '37-totem-copy');
    if (!NOVOICE) await noCut('totem');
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
        /6 cm/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (a square of 6 cm)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'bac' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own objects moved by hand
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
        'bac',
        [
          ['the cylinder tapped', press('solid:cyl')],
          ['the paint pulled', () => pull('[data-drag="paint"]', 0, -30)],
          ['the pavé tapped back', press('solid:pave')],
          ['the solid tipped', () => pull('[data-drag="tilt"]', -40, -60)],
          // the challenge: a SQUARE trace (tipped 45°, dipped 3,5 cm: 7 cm × 7 cm)
          ['typing 45°', type('data-dy-lab-t', '45')],
          ['typing a depth of 3,5', type('data-dy-lab-d', '3,5')],
        ],
      ],
      [
        'boule',
        [
          ['typing 4', type('data-dy-lab-d', '4')],
          ['the glaze pulled', () => pull('[data-drag="glaze"]', 0, 40)],
          ['typing R 34', type('data-dy-lab-r', '34')],
        ],
      ],
      [
        'pointe',
        [
          ['typing 3', type('data-dy-lab-t', '3')],
          ['the paint pulled', () => pull('[data-drag="paint"]', 0, -40)],
          ['typing a base of 10', type('data-dy-lab-a', '10')],
        ],
      ],
      [
        'affiche',
        [
          ['typing AM 3', type('data-dy-lab-am', '3')],
          ['typing AN 4', type('data-dy-lab-an', '4')],
          ['M pulled', () => pull('[data-drag="m"]', 30, -30)],
          ['N pulled', () => pull('[data-drag="n"]', 0, -40)],
          // the challenge: the section becomes the rectangle DCFE (M at D, N at E)
          ['typing AM 10', type('data-dy-lab-am', '10')],
          ['typing AN 8', type('data-dy-lab-an', '8')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-dy-lab="${kind}"] [data-kb-scene] [data-drag], [data-dy-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-dy-lab] [data-kb-formula] .katex').count()) >= 1,
          `fiche bench ${kind}: ${what} changes what it says`,
        );
        was = now;
      }
      w.check(
        (await page.locator('.kb__quest.is-won').count()) >= 1,
        `fiche bench ${kind}: its challenge is won by his hand`,
      );
      await w.shot(page, `63-fiche-lab-${kind}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'bac') w.check(keys === 4, `the end: the four windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__dyLong && { seen: window.__dyLong.seen, long: [...window.__dyLong.long] },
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
    const { page: tp } = await w.teacher({ uid: 9651, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['bac', 'email', 'pointes', 'totem']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'bac') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-dy-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('bac');
    await tp.waitForTimeout(250);
    await stop('totem');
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
      heard.length > 0 && // the bac's own words (« arts plastiques » is said by the poster's room too)
        !heard.some((x) => /pince|charnière|salle d’arts plastiques|Tremper/i.test(x)),
      `a place left by the map says nothing more (${heard.length} sentences heard in the next one)`,
    );
  }

  // a lesson has ONE world (founder, 2026-12-10): another world's word opens NO world — the lesson's home
  {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=reglable`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, '?monde=reglable opens no other world: the lesson’s home');
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world.png` });
  }
});
