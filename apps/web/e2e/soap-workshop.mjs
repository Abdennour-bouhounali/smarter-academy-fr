// THE WALK OF « La savonnerie » (`soap-workshop`, lesson `effet-d-une-homothetie`): played on a running vite of this
// tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under
// 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is
// cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a student (the
// stops reached); the stage start, the check-up's parcel run and the ride (pure play) are kit2d's (Ligne Express's); the
// voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — GAME_WORLD.md §0bis). Here: four
// labels pulled from the roll onto the gabarit × 2; the ribbon's roll tapped; the cut pieces carried onto the gabarit
// × 1,5 (a half on the whole's place first, told); the lid's triangles (the one point down on a place point up first,
// told); eight bricks carried into the mould × 2; the small mould poured four times into the mould × 1,5; the software's
// « Appliquer » and « Étirer » tapped; the property tags carried onto the image (an untrue one first, told); every bench
// of the fiche pulled, pressed and typed.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/soap-workshop.mjs <outDir>   [SV_FROM=<place>] [SV_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'effet-d-une-homothetie';
const CHAPTER = 'espace_geometrie';
const w = createWalk('soap-workshop');

await w.run(async () => {
  const { page } = await w.student({ uid: 9862, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__svLong) return;
      window.__svLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__svLong.seen += 1;
        if (lines > 4) window.__svLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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
      return Math.round(Math.max(c.left - s.right, s.left - c.right, c.top - s.bottom, s.top - c.bottom));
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

  const FROM = process.env.SV_FROM ?? '';
  const NOVOICE = Boolean(process.env.SV_NOVOICE);
  const ORDER = ['', 'etiquette', 'moules', 'enseigne', 'rush', 'teacher'];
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
          const s = document.querySelector('[data-k2-place]')?.svState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.svState?.() ?? null);
        throw new Error(
          `${err.message} — waiting for ${String(fn)}; state ${JSON.stringify(s)}; Zéro « ${await sayText()} »`,
        );
      });
  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.svState?.() ?? null);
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
  const click = async (a) => {
    const [x, y] = await pt(...a);
    await page.mouse.click(x, y);
  };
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
      return [...document.querySelectorAll('.k2-dock, .sv-q, .k2-q, .k2-copy, .sv-plate')]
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
      const z = document.querySelector('[data-k2-place] [data-sv-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-sv-person]')?.getBoundingClientRect().height ?? 0;
      return [z, p];
    });
    w.check(
      r[0] > 0 && r[1] > 0 && r[0] / r[1] > 0.7,
      `${where}: Zéro at his size (${Math.round(r[0])} px, a person ${Math.round(r[1])} px)`,
    );
  };
  /** The formula's plate sits on top, centred, and holds a formula. */
  const plateOnTop = async (where) => {
    const r = await page.evaluate(() => {
      const p = document.querySelector('[data-k2-place] [data-sv-plate="formula"]');
      const v = document.querySelector('[data-k2-place] [data-k2-svg]');
      if (!p || !v) return null;
      const a = p.getBoundingClientRect();
      const b = v.getBoundingClientRect();
      return {
        dx: a.left + a.width / 2 - (b.left + b.width / 2),
        top: a.top - b.top,
        tex: Boolean(p.querySelector('.katex')),
      };
    });
    w.check(
      r && Math.abs(r.dx) < 4 && r.top >= 0 && r.top < 60 && r.tex,
      `${where}: the formula on top, centred (${r ? `${Math.round(r.dx)} px off, ${Math.round(r.top)} px down` : 'none'})`,
    );
  };
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'etiquette') {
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
    // the bar's « Labo » (the lesson's windows and their benches — this lesson has no atelier of its own)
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
      /168 cm³/.test(hookText) && !/21/.test(hookText),
      'the opening question: the soap of 168 cm³ drawn, nothing of the answer',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-moitie');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    w.check(
      (await page.locator('[data-k2-revise], [data-k2-revise-name]').count()) >= 1,
      'check-up: the topic missed is offered to revise (a link where its lesson is built, else its name)',
    );
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('etiquette');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── the places' geometry (soapWorkshop/field.js), in the scene's viewBox 960 × 712 ──
  /** The packing table: the gabarit's corner G at (380, 150), 40 px a cm. */
  const epx = (x, y) => [380 + 40 * x, 150 + 40 * y];
  const ROLL = [140, 168];
  const PIECE = { entiere: [140, 168], demiLarge: [284, 168], demiHaute: [140, 274], quart: [284, 274] };
  const MID = { entiere: epx(2.2, 1.2), demiLarge: epx(5.5, 1.2), demiHaute: epx(2.2, 3), quart: epx(5.5, 3) };
  const TRI = { haut: [126, 209.33], bas: [266, 174.67] };
  const LID_SLOTS = [
    ['haut', epx(2.6, 1.7333)],
    ['haut', epx(1.4, 4.3333)],
    ['haut', epx(4.4, 4.3333)],
    ['bas', epx(2.8, 3.4667)],
  ];
  /** The moulding bench: cavalier perspective from (430, 470), 20 px a cm, the depth at 45° halved. */
  const D = 10 * Math.SQRT1_2;
  const cell = (i, j, z) => [
    430 + 20 * (7 * i + 3.5) + D * (4.5 * j + 2.25),
    470 - 20 * (2.5 * z + 1.25) - D * (4.5 * j + 2.25),
  ];
  const BRICK = [155, 180];
  const POUR = [155, 290];
  const MOULD = [580, 390];
  /** The software: its button at the bottom right of the canvas. */
  const SCREEN_BTN = [605, 486];
  const TAG = (i) => [815, 153 + i * 56];

  // ── « L’étiquette »: four labels, the ribbon, the cut pieces, the lid's triangles, then the beats ──
  if (from('etiquette')) {
    await until(() => window.__k2.scene() === 'etiquette', null, 60000);
    await placeState((s) => s.view === 'big', null, 90000);
    await page.waitForSelector('[data-k2-gesture], [data-sv-q], .k2-q', { timeout: 90000 }).catch(() => {});
    await page.waitForTimeout(300);
    await w.shot(page, '11-etiquette');
    await noCover('etiquette');
    await dark('etiquette');
    await zeroSize('etiquette');
    await plateOnTop('etiquette');
    // four labels pulled from the roll with the real mouse
    for (const [k, at] of [epx(2.2, 1.2), epx(6.6, 1.2), epx(2.2, 3.6), epx(6.6, 3.6)].entries()) {
      await drag(ROLL, at);
      await placeState((s, n) => s.laid === n, k + 1);
    }
    await w.shot(page, '12-etiquette-four');
    await placeState((s) => s.roll, null, 60000);
    await click([290, 405]);
    await placeState((s) => s.ribbon && s.ribbon[1] === 27.2);
    await w.shot(page, '13-etiquette-ribbon');
    // the cut pieces: a half on the whole's place (told, it comes back), then each on its own place
    await placeState((s) => s.view === 'mid' && s.tray.length === 4, null, 60000);
    await drag(PIECE.demiLarge, MID.entiere);
    await said(/n’a pas la forme/, 'etiquette: a piece on the wrong place is told');
    await placeState((s) => s.laid === 0 && s.tray.includes('demiLarge'));
    for (const id of ['entiere', 'demiLarge', 'demiHaute', 'quart']) {
      await drag(PIECE[id], MID[id]);
      await placeState((s, id) => s.kinds.includes(id), id);
    }
    await w.shot(page, '14-etiquette-pieces');
    // the area typed: 15,84 (× 1,5 only: HIS paper shown short, told), then 23,76
    await answer('et-mid', '15,84');
    await placeState((s) => s.his && s.his.copies);
    await said(/couvre 1,5 étiquette/, 'etiquette: HIS 15,84 cm² laid on the gabarit');
    await wrongNotFollowedByRight('etiquette, the area', '23,76');
    await w.shot(page, '15-etiquette-area-wrong');
    await answer('et-mid', '23,76');
    // the lid: the triangle point down on a place point up (told), then the four
    await placeState((s) => s.view === 'lid' && s.tray.length === 2, null, 90000);
    await drag(TRI.bas, LID_SLOTS[0][1]);
    await said(/n’a pas la forme/, 'etiquette: the triangle point down on a place point up is told');
    for (const [kind, at] of LID_SLOTS) {
      const n = (await state()).lid;
      await drag(TRI[kind], at);
      await placeState((s, n) => s.lid === n + 1, n);
    }
    await w.shot(page, '16-etiquette-lid');
    await reason('et-dire1', true);
    // PRÉVOIR: 5,5 cm² × 2,5: 13,75 announced (× k only, told, a new case), then 1,8 for 7,2 cm² × 0,5
    await est('et-est-0');
    await answer('et-pred-0', '13,75');
    await said(/Ton papier de 13,75 cm²/, 'etiquette: a prediction missed is told by HIS paper');
    await wrongNotFollowedByRight('etiquette, a prediction', '34,375');
    await page.waitForTimeout(1200);
    await w.shot(page, '17-etiquette-prediction');
    await est('et-est-1');
    await answer('et-pred-1', '1,8');
    await wrongThenRight('et-rev', '6,25', '2,5', 'etiquette, the reverse');
    await w.shot(page, '18-etiquette-reverse');
    await reason('et-trap', true);
    await w.shot(page, '19-etiquette-stretched');
    await reason('et-arthur', true);
    await w.shot(page, '19b-etiquette-arthur');
    await copy('etiquette', '19c-etiquette-copy');
    if (!NOVOICE) await noCut('etiquette');
  }

  // ── « Les moules »: eight bricks, four pourings, the volume, then the beats ──
  if (from('moules')) {
    if (FROM !== 'moules') await ride('moules');
    await until(() => window.__k2.scene() === 'moules', null, 60000);
    await placeState((s) => s.view === 'big' && s.cart === 'brick', null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '20-moules');
    await noCover('moules');
    await dark('moules');
    await zeroSize('moules');
    await plateOnTop('moules');
    // eight bricks carried with the real mouse: the bottom layer, back to front, then the top one
    const order = [];
    for (const z of [0, 1]) for (const j of [1, 0]) for (const i of [0, 1]) order.push(cell(i, j, z));
    for (const [k, at] of order.entries()) {
      await drag(BRICK, at);
      await placeState((s, n) => s.cells === n, k + 1);
    }
    await w.shot(page, '21-moules-bricks');
    // the small mould poured four times: three full, the fourth keeps what did not fit
    await placeState((s) => s.view === 'mid' && s.cart === 'pour', null, 60000);
    for (let k = 0; k < 4; k += 1) {
      await drag(POUR, MOULD);
      await placeState((s, n) => s.pours > n, k);
    }
    await placeState((s) => Math.abs(s.pours - 3.375) < 1e-6);
    await w.shot(page, '22-moules-poured');
    // the volume typed: 177,19 (× k² only: HIS paste at two thirds, told), then 265,8
    await answer('mo-mid', '177,19');
    await placeState((s) => s.his !== null);
    await said(/jusqu’aux deux tiers/, 'moules: HIS 177,19 cm³ poured to two thirds');
    await wrongNotFollowedByRight('moules, the volume', '265,8');
    await w.shot(page, '23-moules-volume-wrong');
    await answer('mo-mid', '265,8');
    await reason('mo-dire1', true);
    await est('mo-est-0');
    await answer('mo-pred-0', '112,5');
    await said(/112,5 cm³/, 'moules: a prediction missed is told by HIS paste');
    await wrongNotFollowedByRight('moules, a prediction', '281,25');
    await page.waitForTimeout(1200);
    await w.shot(page, '24-moules-prediction');
    await est('mo-est-1');
    await answer('mo-pred-1', '9');
    await wrongThenRight('mo-rev', '3,375', '1,5', 'moules, the reverse');
    await w.shot(page, '25-moules-reverse');
    await reason('mo-trap', true);
    await w.shot(page, '26-moules-tray');
    await reason('mo-arthur', true);
    await answer('mo-fix', '315');
    await said(/à la moitié du grand moule/, 'moules: Arthur’s 315 cm³ stops at half the mould');
    await wrongNotFollowedByRight('moules, Arthur', '630');
    await w.shot(page, '27-moules-arthur');
    await answer('mo-fix', '630');
    await copy('moules', '28-moules-copy');
    if (!NOVOICE) await noCut('moules');
  }

  // ── « L’enseigne »: « Appliquer », the tags, the side; the panel; the stretch; then the beats ──
  /** Every tag that says true carried onto the image, the untrue `wrong` one first (told, it comes back). */
  const tags = async (where, wrong, right) => {
    await placeState((s) => s.applied && s.tags.length > 0 && s.at, null, 60000);
    let s = await state();
    await drag(TAG(s.tags.indexOf(wrong)), s.at);
    await page.waitForTimeout(400);
    s = await state();
    w.check(s.tags.includes(wrong) && s.chips === 0, `${where}: an untrue tag comes back to the panel`);
    await w.shot(page, `${where}-tag-wrong`);
    for (const id of right) {
      s = await state();
      await drag(TAG(s.tags.indexOf(id)), s.at);
      await placeState((s, id) => !s.tags.includes(id), id);
    }
  };
  if (from('enseigne')) {
    if (FROM !== 'enseigne') await ride('enseigne');
    await until(() => window.__k2.scene() === 'enseigne', null, 60000);
    await placeState((s) => s.btn === 'apply', null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '30-enseigne');
    await noCover('enseigne');
    await dark('enseigne');
    await zeroSize('enseigne');
    await plateOnTop('enseigne');
    await click(SCREEN_BTN);
    await tags('31-enseigne-logo', 'cotesNeg', ['angles', 'paralleles', 'cotes', 'losange']);
    await w.shot(page, '32-enseigne-logo');
    await wrongThenRight('en-side', '-9,12', '9,12', 'enseigne, the side');
    await placeState((s) => s.view === 'panel' && s.btn === 'apply', null, 90000);
    await click(SCREEN_BTN);
    await tags('33-enseigne-panel', 'aire15', ['droits', 'bases', 'aire']);
    await w.shot(page, '34-enseigne-panel');
    await placeState((s) => s.view === 'stretch' && s.btn === 'stretch', null, 90000);
    await click(SCREEN_BTN);
    await placeState((s) => s.stretched);
    await reason('en-trap', true);
    await w.shot(page, '35-enseigne-stretch');
    await reason('en-dire1', true);
    // PRÉVOIR: the rectangle × −1,5 announced a square (told, a new figure), then the isosceles × 0,5
    await btn('en-est-0-carre');
    await placeState((s) => s.btn === 'apply');
    await click(SCREEN_BTN);
    await said(/./, 'enseigne: a nature missed is told');
    await page.waitForTimeout(800);
    await w.shot(page, '36-enseigne-prediction');
    await btn('en-est-1-isocele');
    await placeState((s) => s.btn === 'apply');
    await click(SCREEN_BTN);
    await reason('en-arthur', true);
    await wrongThenRight('en-fix', '96', '64', 'enseigne, Arthur’s angle');
    await w.shot(page, '37-enseigne-arthur');
    await copy('enseigne', '38-enseigne-copy');
    if (!NOVOICE) await noCut('enseigne');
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
        /21/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (0,5³ × 168 = 21 cm³)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'etiquette' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own object — the label's corner, the mould's corner, the triangle's corner C —
    // moved by hand, pressed and typed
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
        'etiquette',
        [
          ['the label’s corner pulled', () => pull('[data-drag="corner"]', 48, 0)],
          ['the triangle pressed', press('tri')],
          ['the label pressed back', press('tri')],
          ['the ratio 1,41 typed', type('data-sv-lab-k', '1,41')],
        ],
      ],
      [
        'moule',
        [
          ['the mould’s corner pulled', () => pull('[data-drag="corner"]', 48, 0)],
          ['the tray pressed', press('flat')],
          ['the mould pressed back', press('flat')],
          ['the ratio 3 typed', type('data-sv-lab-k', '3')],
        ],
      ],
      [
        'logiciel',
        [
          ['the corner C pulled', () => pull('[data-drag="c"]', 36, -18)],
          ['the figure stretched', press('stretch')],
          ['the stretch undone', press('stretch')],
          ['the ratio −1 typed', type('data-sv-lab-k', '-1')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-sv-lab="${kind}"] [data-kb-scene] [data-drag], [data-sv-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-sv-lab] [data-kb-formula] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'etiquette')
      w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__svLong && { seen: window.__svLong.seen, long: [...window.__svLong.long] },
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
    const { page: tp } = await w.teacher({ uid: 9863, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['etiquette', 'moules', 'enseigne']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'etiquette') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-sv-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('etiquette');
    await tp.waitForTimeout(250);
    await stop('enseigne');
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
      heard.length > 0 && !heard.some((x) => /ruban|gabarit|table d’emballage/i.test(x)),
      `a place left by the map says nothing more (${heard.length} sentences heard in the next one)`,
    );
  }
});
