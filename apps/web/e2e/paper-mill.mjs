// THE WALK OF « Le moulin à papier » (`paper-mill`, lesson `puissances-d-exposant-negatif`): played on a running vite
// of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no
// text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control;
// no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a
// student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure
// play) are kit2d's; the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: the A0's edge pulled up (a fold) and its side pulled out (an unfold), others clicked; a
// move off Sami's fiche (told), « Recommencer »; two tiles of one row (refused), a top tile carried onto a bottom one,
// another clicked; Maëlle's map paired by clicks; the 3 carried onto the 2 (refused); the comb's handle slid to 5 (told,
// « Recoller »), then to 10 and to 2, ✂ pressed, a part carried to the loupe, others clicked; a pile of A5 clicked
// (refused), an A4 carried onto the table, others clicked; a card pulled open, one clicked; the lid carried over the
// block, then clicked; the roll's end pulled along the hall.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/paper-mill.mjs <outDir>   [PM_FROM=<place>] [PM_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'puissances-d-exposant-negatif';
const CHAPTER = 'nombres_calculs';
const w = createWalk('paper-mill');

await w.run(async () => {
  const { page } = await w.student({ uid: 9640, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__pmLong) return;
      window.__pmLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__pmLong.seen += 1;
        if (lines > 4) window.__pmLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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

  const FROM = process.env.PM_FROM ?? '';
  const NOVOICE = Boolean(process.env.PM_NOVOICE);
  const ORDER = ['', 'pliage', 'coupe', 'formats', 'expedition', 'rush', 'teacher'];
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
          const s = document.querySelector('[data-k2-place]')?.pmState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.pmState?.() ?? null);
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
      return [...document.querySelectorAll('.k2-dock, .pm-q, .k2-q, .k2-copy, .pm-plate')]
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
      const z = document.querySelector('[data-k2-place] [data-pm-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-pm-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'pliage') {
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
      /250 feuilles/.test(hookText) && /10 m/.test(hookText) && /2,5 cm/.test(hookText),
      'the opening question: the packet of 250 sheets, its 2,5 cm and the 10 m of the mill are drawn',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-cent');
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
    await ride('pliage');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── the places' helpers ──
  const est = async (id) => {
    const b = page.locator(`[data-k2-btn^="${id}-"]`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  /** A count and its side (« il reste 3 facteurs, en bas »). */
  const countSide = async (id, n, side) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 });
    await f.fill(String(n));
    await btn(`${id}-${side}`);
    await btn(`${id}-ok`);
  };
  /** Two numbers judged each alone (a length in decimal writing and the denominator of its fraction). */
  const both = async (id, dec, den) => {
    const a = page.locator(`[data-k2-input="${id}-dec"]:not([disabled])`).first();
    await a.waitFor({ timeout: 90000 });
    if (dec !== null) await a.fill(String(dec));
    const b = page.locator(`[data-k2-input="${id}-den"]`).first();
    if (den !== null && !(await b.isDisabled())) await b.fill(String(den));
    await btn(`${id}-ok`);
  };
  /** The screen centre of a node of the place. */
  const centre = async (sel) => {
    const b = await page.locator(`[data-k2-place] ${sel}`).first().boundingBox();
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  /** A node of the place dragged with the real mouse to a point of the scene. */
  const dragTo = async (sel, to) => mouseDrag(await centre(sel), await pt(...to));
  /** A node of the place clicked with the real mouse. */
  const hit = async (sel) => page.mouse.click(...(await centre(sel)));
  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.pmState?.());

  // ── « La table de pliage »: edges folded over, tiles paired, counts and sides ──
  if (from('pliage')) {
    await until(() => window.__k2.scene() === 'pliage', null, 60000);
    await placeState((s) => s.handles && s.fiche === 0, null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-pliage');
    await noCover('pliage');
    await dark('pliage');
    await zeroSize('pliage');
    // the A0's bottom edge pulled up with the mouse: a fold, a tile under the bar
    const fold = async (id, real = false) => {
      const n = (await state()).moves.length;
      if (real) {
        const [x, y] = await centre(`[data-pm-fold="${id}"] .pm-grip`);
        const [ox, oy] = await pt(300, 150);
        const k = id === 'P' ? -1 : 1;
        const d = Math.hypot(ox - x, oy - y);
        await mouseDrag([x, y], [x + (k * 70 * (ox - x)) / d, y + (k * 70 * (oy - y)) / d]);
      } else await hit(`[data-pm-fold="${id}"] .pm-grip`);
      await placeState((s, n) => s.moves.length === n + 1, n);
    };
    await fold('P', true);
    await placeState((s) => s.bottom === 1 && s.fiche === 1);
    w.check(true, 'pliage: the A0 folded by the hand, a factor 2 under the bar');
    await fold('P');
    // off the fiche: told by Sami, the fiche blinks, « Recommencer » starts it again
    await fold('P');
    await said(/pas ma fiche/, 'pliage: a move off the fiche is told');
    await w.shot(page, '12-pliage-off-fiche');
    await btn('pl-restart');
    await placeState((s) => s.moves === '' && s.fiche === 0);
    await fold('P');
    await fold('P');
    await fold('D', true);
    w.check((await state()).top === 1, 'pliage: the sheet unfolded by the hand, a factor 2 on top');
    for (const m of ['P', 'P', 'D', 'P']) await fold(m);
    await placeState((s) => s.fiche === 7 && !s.handles);
    await w.shot(page, '13-pliage-fiche-done');
    // the pairs: a top tile carried onto a bottom one with the mouse, then a tile clicked
    await placeState((s) => s.tiles, null, 30000);
    const tile = (row, i) => [40 + 46 * i + 20, (row === 'top' ? 196 : 290) + 23];
    await dragTo('[data-pm-piece="t:top:0"]', tile('top', 1));
    await said(/un facteur en haut et un en bas/, 'pliage: two tiles of the same row are not a pair');
    await dragTo('[data-pm-piece="t:top:0"]', tile('bottom', 0));
    await placeState((s) => s.pairs === 1);
    await hit('[data-pm-piece="t:top:1"]');
    await placeState((s) => s.pairs === 2 && !s.tiles);
    await w.shot(page, '14-pliage-pairs');
    // the count: 3 on top first — HIS sheet drawn over the true one, the side told
    await countSide('pl-count', 3, 'haut');
    await placeState((s) => s.his === -3);
    await wrongNotFollowedByRight('pliage, the count', 'en bas');
    await w.shot(page, '15-pliage-count-wrong');
    await countSide('pl-count', 3, 'bas');
    // Maëlle's pocket map: the world plays her fiche, he pairs by clicks
    await placeState((s) => s.tiles && s.moves.length === 6, null, 60000);
    await hit('[data-pm-piece="t:bottom:0"]');
    await placeState((s) => s.pairs === 1);
    await hit('[data-pm-piece="t:bottom:1"]');
    await placeState((s) => s.pairs === 2 && !s.tiles);
    await countSide('pl-map', 2, 'bas');
    await said(/plus petite que pliée/, 'pliage: the map on the wrong side is told by HIS side');
    await countSide('pl-map', 2, 'haut');
    await reason('pl-dire1', true);
    await reason('pl-dire2', true);
    // PRÉVOIR: the leaflet in three — 3 on top announced, the folds played, another case comes
    await est('pl-est-0');
    await countSide('pl-pred-0', 3, 'haut');
    await said(/Tu as annoncé 3 en haut/, 'pliage: a prediction missed is told by HIS count and side');
    await wrongNotFollowedByRight('pliage, a prediction', 'en bas');
    await page.waitForTimeout(2500);
    await w.shot(page, '16-pliage-prediction');
    await est('pl-est-1');
    await countSide('pl-pred-1', 3, 'haut');
    // the reverse: 2 folds first — HIS sheet larger than the quarter
    await answer('pl-reverse', 2);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight('pliage, the reverse', '5 plis');
    await w.shot(page, '16b-pliage-reverse-wrong');
    await answer('pl-reverse', 5);
    // the trap: the 3 carried onto the 2 — refused
    await placeState((s) => s.tiles, null, 60000);
    await w.shot(page, '17-pliage-trap');
    await dragTo('[data-pm-piece="t:top:0"]', tile('bottom', 0));
    await said(/même facteur/, 'pliage: a 3 on a 2 is refused');
    await reason('pl-hugo', true);
    await wrongThenRight('pl-hugo-val', 0, 1, 'pliage, Hugo', '= 1');
    await copy('pliage', '18-pliage-copy');
    if (!NOVOICE) await noCut('pliage');
  }

  // ── « Le coupe-bande »: the comb slid, ✂ pressed, a part carried to the loupe ──
  if (from('coupe')) {
    if (FROM !== 'coupe') await ride('coupe');
    await until(() => window.__k2.scene() === 'coupe', null, 60000);
    await placeState((s) => s.combLive, null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '20-coupe');
    await noCover('coupe');
    await dark('coupe');
    await zeroSize('coupe');
    const combX = (n) => 30 + 900 / n;
    const slide = async (n) => {
      await dragTo('[data-pm-comb="handle"] .pm-grip', [combX(n), 137]);
      await placeState((s, n) => s.comb === n, n);
    };
    /** One cut in n: the comb slid if it is elsewhere, ✂ pressed, a part carried (mouse) or clicked. */
    const cut = async (n, real = false) => {
      await placeState((s) => s.combLive, null, 60000);
      if ((await state()).comb !== n) await slide(n);
      await hit('[data-pm-press="cut"]');
      await placeState((s) => s.carry, null, 10000);
      const before = (await state()).loupe;
      if (real) await dragTo('[data-pm-piece="cut:0"]', [860, 640]);
      else await hit('[data-pm-piece="cut:1"]');
      await placeState((s, b) => !s.carry && s.loupe !== null && s.loupe !== b, before, 10000);
    };
    // the comb slid to 5 by the hand: cut in five — told, « Recoller »
    await slide(5);
    w.check(true, 'coupe: the comb slid by the hand to 5 parts');
    await hit('[data-pm-press="cut"]');
    await said(/se coupent en dix/, 'coupe: a cut in another count is told');
    await w.shot(page, '21-coupe-in-five');
    await btn('co-undo');
    await cut(10, true);
    w.check(true, 'coupe: a part carried to the loupe by the hand');
    await w.shot(page, '22-coupe-loupe');
    await cut(10);
    await cut(10);
    // the length: 0,01 first — marked on the loupe's ruler; the denominator right stays
    await both('co-ten', '0,01', 1000);
    await placeState((s) => s.his === 0.01);
    await wrongNotFollowedByRight('coupe, the length', '0,001');
    await w.shot(page, '23-coupe-length-wrong');
    await both('co-ten', '0,001', null);
    for (let k = 0; k < 3; k += 1) await cut(2);
    await both('co-two', '0,125', 8);
    await reason('co-dire1', true);
    await reason('co-dire2', true);
    await est('co-est-0');
    await answer('co-pred-0', '0,001');
    await said(/Tu as annoncé 0,001 m/, 'coupe: a prediction missed is told by HIS length');
    await wrongNotFollowedByRight('coupe, a prediction', '0,0001');
    await page.waitForTimeout(2600);
    await w.shot(page, '24-coupe-prediction');
    await est('co-est-1');
    await answer('co-pred-1', '0,0625');
    await wrongThenRight('co-reverse', 2, -2, 'coupe, the reverse', '−2');
    await w.shot(page, '25-coupe-reverse');
    await reason('co-trap', true);
    await reason('co-hugo', true);
    await wrongThenRight('co-hugo-val', -6, 9, 'coupe, Hugo', '= 9');
    await copy('coupe', '26-coupe-copy');
    if (!NOVOICE) await noCut('coupe');
  }

  // ── « La salle des formats »: sheets carried from the piles, cards pulled open ──
  if (from('formats')) {
    if (FROM !== 'formats') await ride('formats');
    await until(() => window.__k2.scene() === 'formats', null, 60000);
    await placeState((s) => s.piles && s.want === 4, null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '30-formats');
    await noCover('formats');
    await dark('formats');
    await zeroSize('formats');
    // a sheet of another format: refused, told
    await hit('[data-pm-piece="pile:5"]');
    await said(/n’a pas sa place/, 'formats: a sheet of another format is refused');
    // an A4 carried with the mouse onto the table, the others clicked
    await dragTo('[data-pm-piece="pile:4"]', [208, 388]);
    await placeState((s) => s.laid === 1);
    w.check(true, 'formats: an A4 carried by the hand onto the table');
    while ((await state()).piles) {
      const n = (await state()).laid;
      await hit('[data-pm-piece="pile:4"]');
      await placeState((s, n) => s.laid > n || !s.piles, n);
    }
    await placeState((s) => s.laid === 8);
    // the cards: one pulled open with the mouse, one clicked
    await placeState((s) => s.cards?.live, null, 30000);
    const [cx, cy] = await centre('[data-pm-piece="card:0"]');
    await mouseDrag([cx, cy], [cx + 70, cy]);
    await placeState((s) => s.cards.open[0]);
    await hit('[data-pm-piece="card:1"]');
    await placeState((s) => !s.cards.live);
    await w.shot(page, '31-formats-cards');
    await wrongThenRight('fo-pages', -7, -1, 'formats, the pages', '−1');
    await w.shot(page, '32-formats-half');
    // A6 cards in an A2: four one by one, then by fours
    await placeState((s) => s.piles && s.want === 6, null, 60000);
    while ((await state()).piles) {
      const n = (await state()).laid;
      await hit('[data-pm-piece="pile:6"]');
      await placeState((s, n) => s.laid > n || !s.piles, n);
    }
    await placeState((s) => s.laid === 16);
    await placeState((s) => s.cards?.live, null, 30000);
    await hit('[data-pm-piece="card:0"]');
    await hit('[data-pm-piece="card:1"]');
    await placeState((s) => !s.cards.live);
    await wrongThenRight('fo-cards', -8, 4, 'formats, the cards', '16');
    await wrongThenRight('fo-cards-count', 8, 16, 'formats, the count', '16');
    await reason('fo-dire1', true);
    await reason('fo-dire2', true);
    await est('fo-est-0');
    await answer('fo-pred-0', 1);
    await said(/Tu as annoncé l’exposant 1/, 'formats: a prediction missed is told by HIS exponent');
    await page.waitForTimeout(2600);
    await w.shot(page, '33-formats-prediction');
    await est('fo-est-1');
    await answer('fo-pred-1', -3);
    await wrongThenRight('fo-reverse', 3, 4, 'formats, the reverse', 'seize');
    // the trap: two A4 laid, their area is not 2^-8
    await placeState((s) => s.piles && s.want === 4, null, 60000);
    await hit('[data-pm-piece="pile:4"]');
    await placeState((s) => s.laid === 1);
    await hit('[data-pm-piece="pile:4"]');
    await wrongThenRight('fo-trap', -8, -3, 'formats, the trap', 'A3');
    await w.shot(page, '34-formats-trap');
    await reason('fo-hugo', true);
    await wrongThenRight('fo-hugo-val', -8, -2, 'formats, Hugo', '−2');
    await copy('formats', '35-formats-copy');
    if (!NOVOICE) await noCut('formats');
  }

  // ── « L’expédition »: the lid closed level by level, the roll unrolled ──
  if (from('expedition')) {
    if (FROM !== 'expedition') await ride('expedition');
    await until(() => window.__k2.scene() === 'expedition', null, 60000);
    await placeState((s) => s.lid, null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '40-expedition');
    await noCover('expedition');
    await dark('expedition');
    await zeroSize('expedition');
    await dragTo('[data-pm-piece="lid"]', [480, 400]);
    await placeState((s) => s.level === 1);
    w.check(true, 'expedition: the lid carried by the hand over the block');
    await placeState((s) => s.lid, null, 30000);
    await hit('[data-pm-piece="lid"]');
    await placeState((s) => s.level === 2);
    await placeState((s) => s.lid, null, 30000);
    await hit('[data-pm-piece="lid"]');
    await placeState((s) => s.level === 3);
    await w.shot(page, '41-expedition-pallet');
    await wrongThenRight('ex-pallet', 5, 6, 'expedition, the pallet', '6');
    // the roll's end pulled along the hall with the mouse
    await placeState((s) => s.rollLive, null, 60000);
    await dragTo('[data-pm-roll="end"] .pm-grip', [930, 640]);
    await placeState((s) => s.roll === 1 && !s.rollLive);
    w.check(true, 'expedition: the roll unrolled by the hand');
    await wrongThenRight('ex-roll', 2, 6, 'expedition, the roll', '6');
    await w.shot(page, '42-expedition-roll');
    await reason('ex-dire1', true);
    await reason('ex-dire2', true);
    await est('ex-est-0');
    await answer('ex-pred-0', 4);
    await said(/Tu as annoncé l’exposant 4/, 'expedition: a prediction missed is told by HIS exponent');
    await wrongNotFollowedByRight('expedition, a prediction', '8');
    await page.waitForTimeout(2600);
    await w.shot(page, '43-expedition-prediction');
    await answer('ex-pred-1', 4);
    await wrongThenRight('ex-reverse', 10, 3, 'expedition, the reverse', '3');
    await reason('ex-trap', true);
    await reason('ex-hugo', true);
    await wrongThenRight('ex-hugo-val', 7, 12, 'expedition, Hugo', '12');
    await copy('expedition', '44-expedition-copy');
    if (!NOVOICE) await noCut('expedition');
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
        /feuilles/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (10^5 sheets)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'pliage' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own objects — the rack of tiles, the strip, the table's sheets, the pallet and
    // the roll — pressed and typed; the first challenge won by his hand
    const benchText = () =>
      page.evaluate(() =>
        ['[data-kb-formula]', '[data-kb-scene]', '[data-kb-say]']
          .map((q) => document.querySelector(q).textContent)
          .join(),
      );
    const press =
      (...ids) =>
      async () => {
        for (const id of ids) await page.locator(`[data-kb-scene] [data-press="${id}"]`).first().click();
      };
    const type = (hook, n) => async () => {
      await page.fill(`[${hook}]`, n);
      await page.press(`[${hook}]`, 'Enter');
    };
    const BENCHES = {
      quotient: [
        ['« plier » pressed (6 folds, 2 unfolds)', press('fold')],
        ['« déplier » pressed', press('unfold')],
        ['unfolding in 3 typed', type('data-pm-lab-b', '3')],
      ],
      inverse: [
        ['cutting in 5 typed', type('data-pm-lab-a', '5')],
        ['two cuts typed', type('data-pm-lab-n', '2')],
        ['« couper » pressed', press('cut')],
      ],
      definition: [
        ['the format A7 typed', type('data-pm-lab-n', '7')],
        ['2^5 sheets typed', type('data-pm-lab-m', '5')],
        ['« plus petites » pressed', press('smaller')],
      ],
      regles: [
        ['a level of 10^4 typed', type('data-pm-lab-m', '4')],
        ['the roll chosen', press('tool:1')],
        ['a roll of 10^-3 m typed', type('data-pm-lab-p', '-3')],
      ],
    };
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-pm-lab] [data-kb-scene] [data-press]', { timeout: 15000 });
      const kind = await page.locator('[data-pm-lab]').first().getAttribute('data-pm-lab');
      const moves = BENCHES[kind];
      w.check(Boolean(moves), `fiche bench ${kind}: a bench of this world opens`);
      if (!moves) {
        await page.keyboard.press('Escape');
        continue;
      }
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-pm-lab] [data-kb-formula] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'pliage') w.check(keys === 4, `the end: the four windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__pmLong && { seen: window.__pmLong.seen, long: [...window.__pmLong.long] },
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
    const { page: tp } = await w.teacher({ uid: 9641, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['pliage', 'coupe', 'formats', 'expedition']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'pliage') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-pm-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('pliage');
    await tp.waitForTimeout(250);
    await stop('expedition');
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
      heard.length > 0 && !heard.some((x) => /pliage|feuille A0|Sami|tuile/i.test(x)),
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
