// THE WALK OF « Les jeunes sapeurs-pompiers » (`fire-cadets`, lesson `grandeurs-composees`): played on a running vite
// of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no
// text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no
// control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop)
// and as a student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the
// ride (pure play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — GAME_WORLD.md §0bis). Here: the
// lever HELD (the ladder rises, stops when let go); ONE second's piece pulled up (too high first); the unit tiles
// carried (s over m first, then swapped); the cup's level and the spring's scoop pulled; a slip carried (refused) and
// one clicked; the pump's knob turned, then clicked at 7; the flag carried along the road; the pump's plate slid; unit
// tokens carried onto each other (m onto s refused), a card flipped, a rest carried and one clicked; tray magnets
// clicked and carried; a calculation composed by clicks (reversed) then carried; the « 120 min » magnet carried.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/fire-cadets.mjs <outDir>   [FC_FROM=<place>] [FC_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'grandeurs-composees';
const CHAPTER = 'grandeurs_mesures';
const w = createWalk('fire-cadets');

await w.run(async () => {
  const { page } = await w.student({ uid: 9610, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__fcLong) return;
      window.__fcLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__fcLong.seen += 1;
        if (lines > 4) window.__fcLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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

  const FROM = process.env.FC_FROM ?? '';
  const NOVOICE = Boolean(process.env.FC_NOVOICE);
  const ORDER = ['', 'echelle', 'citerne', 'tableau', 'rush', 'teacher'];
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
          const s = document.querySelector('[data-k2-place]')?.fcState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.fcState?.() ?? null);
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
  /** The same, for a sentence the world says only after the board has simplified (a few seconds of moves). */
  const saidAfter = async (re, what, timeout = 12000) => {
    await page
      .waitForFunction(
        (src) => new RegExp(src).test(document.querySelector('[data-k2-say-text]')?.textContent ?? ''),
        re.source,
        {
          timeout,
        },
      )
      .catch(() => {});
    await said(re, what);
  };
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .fc-q, .k2-q, .k2-copy, .fc-plate')]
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
      const z = document.querySelector('[data-k2-place] [data-fc-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-fc-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'echelle') {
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
      /3 200 L/.test(hookText) && /1 200 L en 3 min/.test(hookText),
      'the opening question: the truck’s tank of 3 200 L and the lance’s 1 200 L in 3 min are drawn',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-cinq');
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
    await ride('echelle');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── the places' geometry (fireCadets/field.js), in the scene's viewBox ──
  const GROUND = 690;
  const est = async (id) => {
    const b = page.locator(`[data-k2-btn^="${id}-"]`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  /** The centre of a piece of the scene (data-fc-piece), on the screen. */
  const at = async (id) => {
    const b = await page.locator(`[data-k2-place] [data-fc-piece="${id}"]`).first().boundingBox();
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  /** A piece of the scene carried with the real mouse onto a point of the viewBox. */
  const carryTo = async (id, to) => mouseDrag(await at(id), await pt(...to));
  const clickPiece = async (id) => page.mouse.click(...(await at(id)));
  /** The dividing card flipped by a real click at its centre (its tokens are pieces drawn over it). */
  const flipCard = async () => {
    const b = await page.locator('[data-k2-place] [data-fc-flip="b"]').first().boundingBox({ timeout: 30000 });
    await page.mouse.click(b.x + b.width / 2, b.y + b.height - 12);
  };

  // ── « La grande échelle »: the lever held, ONE second's piece stacked, the tiles; the lance; the sand ──
  if (from('echelle')) {
    await until(() => window.__k2.scene() === 'echelle', null, 60000);
    await placeState((s) => s.lever, null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-echelle');
    await noCover('echelle');
    await dark('echelle');
    await zeroSize('echelle');
    // the lever HELD with the real mouse: the ladder rises while it is held, stops when it is let go
    const lever = await pt(620, 535);
    await page.mouse.move(...lever);
    await page.mouse.down();
    await page.waitForTimeout(1500);
    const held = await page.evaluate(() => document.querySelector('[data-k2-place]').fcState());
    await page.mouse.up();
    w.check(held.held && held.h > 0, `echelle: the ladder rises while the lever is held (${held.h} m)`);
    await page.waitForTimeout(400);
    const after = await page.evaluate(() => document.querySelector('[data-k2-place]').fcState());
    await page.waitForTimeout(400);
    const later = await page.evaluate(() => document.querySelector('[data-k2-place]').fcState());
    w.check(!later.held && later.h === after.h, `echelle: let go, the ladder stops (${later.h} m)`);
    await w.shot(page, '12-echelle-held');
    await btn('ec-fold');
    await placeState((s) => s.piece, null, 90000);
    // ONE second's piece pulled up with the mouse to 2 m: 16 pieces climb too high, HIS value told
    await drag([806, GROUND - 10], [806, GROUND - 40]);
    await placeState((s) => s.p === 2);
    await btn('ec-piece-ok');
    await said(/32 m : plus haut/, 'echelle: 16 pieces of 2 m are told by HIS height (32 m)');
    await wrongNotFollowedByRight('echelle, the piece', '1,5');
    await placeState((s) => s.shown === 16);
    await w.shot(page, '13-echelle-piece-high');
    await answer('ec-piece', '1,5');
    await placeState((s) => s.tilesLive, null, 60000);
    // the tiles: s on top, m below first (told), then m carried onto the top: they swap
    await carryTo('tile-s', [719, 220]);
    await carryTo('tile-m', [719, 274]);
    await said(/secondes pour un mètre/, 'echelle: s over m is told by what it says');
    await w.shot(page, '14-echelle-tiles-wrong');
    await carryTo('tile-m', [719, 220]);
    await placeState((s) => !s.tilesLive && s.slots[0] === 'm' && s.slots[1] === 's');
    await w.shot(page, '15-echelle-tiles');
    // the lance: a slice of 100 L typed (under), then the cup's level pulled with the mouse to 150 L
    await placeState((s) => s.view === 'hose' && s.piece, null, 90000);
    await answer('ec-slice', 100);
    await said(/s’arrêtent à 500 L/, 'echelle: 5 slices of 100 L are told by HIS total');
    await drag([470, GROUND - 50], [470, GROUND - 75]);
    await placeState((s) => s.p === 150);
    await btn('ec-slice-ok');
    await placeState((s) => s.tilesLive, null, 60000);
    await clickPiece('tile-L');
    await clickPiece('tile-min');
    await placeState((s) => !s.tilesLive && s.slots[0] === 'L');
    await w.shot(page, '16-echelle-hose');
    // the sand: 1,5 kg typed (too light), the spring's scoop pulled down to 1,6 kg
    await placeState((s) => s.view === 'sand' && s.piece, null, 90000);
    await answer('ec-scoop', '1,5');
    await said(/30 kg/, 'echelle: 20 litres of HIS sand are told by HIS mass (30 kg)');
    await w.shot(page, '17-echelle-sand-wrong');
    await drag([140, 352], [140, 412]);
    await placeState((s) => s.p === 1.6);
    await btn('ec-scoop-ok');
    await placeState((s) => s.tilesLive, null, 60000);
    await clickPiece('tile-kg');
    await clickPiece('tile-L');
    await answer('ec-water', 1);
    await reason('ec-dire1', true);
    await reason('ec-dire2');
    // PRÉVOIR: the nacelle — 1 m/s announced, the pieces stacked on the gauge, another machine comes
    await est('ec-est-0');
    await answer('ec-pred-0', 1);
    await said(/ne font pas/, 'echelle: a prediction missed is told by HIS pieces');
    await wrongNotFollowedByRight('echelle, a prediction', '0,75');
    await page.waitForTimeout(1600);
    await w.shot(page, '18-echelle-prediction');
    await est('ec-est-1');
    await answer('ec-pred-1', 250);
    await reason('ec-why', true);
    // the reverse: the slip of 640 L carried onto the plate (refused), then 560 clicked
    await placeState((s) => s.view === 'slips', null, 60000);
    await page.waitForSelector('[data-fc-piece="slip-640"]', { timeout: 60000 });
    await carryTo('slip-640', [330, 150]);
    await said(/160 litres chaque minute/, 'echelle: a slip that does not prove 140 L/min says what it proves');
    await clickPiece('slip-560');
    await placeState((s) => s.slips.some(([v, st]) => v === 560 && st === 'ok'));
    await w.shot(page, '19-echelle-slips');
    await btn('ec-trap-run');
    await reason('ec-trap', true);
    await w.shot(page, '19b-echelle-trap');
    await reason('ec-theo');
    await wrongThenRight('ec-fix', '0,007', 150, 'echelle, Théo', '150');
    await copy('echelle', '19c-echelle-copy');
    if (!NOVOICE) await noCut('echelle');
  }

  // ── « La citerne »: the dial turned, the bâche filled, the flag on the road, the plate, the trip ──
  if (from('citerne')) {
    if (FROM !== 'citerne') await ride('citerne');
    await until(() => window.__k2.scene() === 'citerne', null, 60000);
    await placeState((s) => s.dial, null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '20-citerne');
    await noCover('citerne');
    await dark('citerne');
    await zeroSize('citerne');
    // the knob turned with the real mouse from 0 to 3 minutes
    const knob = (m) => {
      const a = ((-150 + 30 * m) * Math.PI) / 180;
      return [440 + 100 * Math.sin(a), 520 - 100 * Math.cos(a)];
    };
    await drag(knob(0), knob(3));
    await placeState((s) => s.m === 3);
    await btn('ci-free-ok');
    await placeState((s) => s.tank === 2100 && s.w === 900, null, 30000);
    await w.shot(page, '21-citerne-free');
    // after 6 minutes: 50 L announced (told), then after 4 minutes: 1 200
    await answer('ci-ask-0', 50);
    await said(/une seule minute/, 'citerne: 50 L is told as less than one minute');
    await wrongNotFollowedByRight('citerne, 6 minutes', '1 800');
    await page.waitForTimeout(800);
    await w.shot(page, '22-citerne-ask-wrong');
    await answer('ci-ask-1', 1200);
    // the bâche: 6 minutes typed (not full), then 7 clicked on the dial
    await answer('ci-fill', 6);
    await said(/pas pleine/, 'citerne: 6 minutes do not fill the bâche');
    await placeState((s) => !s.running, null, 30000);
    await clickAt(knob(7));
    await placeState((s) => s.m === 7);
    await btn('ci-fill-ok');
    await placeState((s) => s.w === 2100, null, 30000);
    await w.shot(page, '23-citerne-full');
    await reason('ci-dire1', true);
    await reason('ci-dire2');
    // PRÉVOIR: the flag carried along the road to 4 km (wrong), then the time to the station typed
    await placeState((s) => s.view === 'road' && s.flagLive, null, 60000);
    await drag([30, 500], [750, 500]);
    await placeState((s) => s.flag === 4000);
    await btn('ci-pred-0-ok');
    await said(/Tu as annoncé 4\s?000/, 'citerne: a flag misplaced is told by HIS number');
    await page.waitForTimeout(1200);
    await w.shot(page, '24-citerne-road');
    await answer('ci-pred-1', 5);
    await reason('ci-why', true);
    // the reverse: 400 L/min typed (not full), then the plate slid with the mouse to 420
    await placeState((s) => s.plate, null, 60000);
    await answer('ci-reverse', 400);
    await placeState((s) => !s.running && s.rate === 400, null, 30000);
    await drag([440, 370], [450, 370]);
    await placeState((s) => s.rate === 420);
    await btn('ci-reverse-ok');
    await placeState((s) => s.w === 2100, null, 30000);
    await w.shot(page, '25-citerne-plate');
    // the trip in two parts, Théo's mean of the speeds
    await wrongThenRight('ci-part1', 4000, 4500, 'citerne, the town part', '4 500');
    await answer('ci-part2', 2700);
    await reason('ci-mean', true);
    await w.shot(page, '26-citerne-trip');
    await wrongThenRight('ci-meantype', 1050, 900, 'citerne, the mean speed', '900');
    await reason('ci-theo');
    await wrongThenRight('ci-fix', '15,6', 40, 'citerne, Théo', '40 kg');
    await w.shot(page, '27-citerne-theo');
    await copy('citerne', '28-citerne-copy');
    if (!NOVOICE) await noCut('citerne');
  }

  // ── « Le tableau aimanté »: units cancelled, a card flipped, a rest carried, a calculation composed ──
  if (from('tableau')) {
    if (FROM !== 'tableau') await ride('tableau');
    await until(() => window.__k2.scene() === 'tableau', null, 60000);
    await placeState((s) => s.cur?.live, null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '30-tableau');
    await noCover('tableau');
    await dark('tableau');
    await zeroSize('tableau');
    // m onto s: not the same unit (told); then s of the bottom carried onto s of the top
    await mouseDrag(await at('a-top-0'), await at('a-bot-0'));
    await said(/ne sont pas la même unité/, 'tableau: m onto s is refused, said why');
    await mouseDrag(await at('a-bot-0'), await at('b-top-0'));
    await placeState((s) => s.restLive, null, 30000);
    await carryTo('rest', [695, 600]);
    await placeState((s) => s.result.unit === 'm');
    await w.shot(page, '31-tableau-ladder');
    // the bâche: a token tried before the flip (told), the card flipped, the litres clicked, the rest clicked
    await placeState((s) => s.cur?.op === '÷' && s.cur.live, null, 60000);
    await clickPiece('a-top-0');
    await said(/retourne d’abord/, 'tableau: a division is flipped first');
    await flipCard();
    await placeState((s) => s.cur.op === '×');
    await clickPiece('a-top-0');
    await placeState((s) => s.restLive, null, 30000);
    await clickPiece('rest');
    await placeState((s) => s.result.unit === 'min');
    await w.shot(page, '32-tableau-bache');
    // Théo's product: the two litres on one floor do not cancel
    await placeState((s) => s.cur?.live && s.cur.op === '×' && s.cur.b[1].includes('min'), null, 60000);
    await clickPiece('a-top-0');
    await said(/ne s’annulent pas/, 'tableau: two L on the same floor do not cancel');
    await placeState((s) => s.result.unit === 'L²/min', null, 30000);
    await w.shot(page, '33-tableau-theo');
    await reason('ta-dire1', true);
    await reason('ta-dire2');
    // PRÉVOIR: an estimate, m set on 48 kg ÷ 2,4 kg/L (told, the board simplifies), then m carried for 900 × 7
    await est('ta-est-0');
    await placeState((s) => s.tray, null, 30000);
    await clickPiece('tray-0');
    await saidAfter(/il reste/, 'tableau: a unit predicted wrong is told by what remains');
    await page.waitForTimeout(600);
    await w.shot(page, '34-tableau-predict');
    await est('ta-est-1');
    await placeState((s) => s.tray, null, 30000);
    await carryTo('tray-0', [695, 600]);
    await placeState((s) => s.result.unit === 'm' && s.result.tone === 'is-ok', null, 30000);
    // the reverse: 300 L/min ÷ 1 500 L composed by clicks (told), then 1 500 L ÷ 300 L/min carried
    await placeState((s) => s.compose, null, 60000);
    await clickPiece('c-b');
    await clickPiece('c-a');
    await clickPiece('c-d');
    await saidAfter(/par minute/, 'tableau: the reversed composition leaves « par minute »');
    await placeState((s) => s.compose && !s.compose.a, null, 30000);
    await carryTo('c-a', [340, 150]);
    await carryTo('c-b', [700, 150]);
    await carryTo('c-d', [520, 150]);
    await answer('ta-compose', 5);
    await w.shot(page, '35-tableau-compose');
    // 2 h among minutes: min onto h refused, the « 120 min » magnet carried onto 2 h
    await placeState((s) => s.cur?.live && s.cur.b[0].includes('h'), null, 60000);
    await clickPiece('a-bot-0');
    await said(/ne sont pas la même unité/, 'tableau: min and h do not cancel');
    await reason('ta-hours', true);
    await placeState((s) => s.swap, null, 30000);
    await carryTo('swap', [700, 210]);
    await wrongThenRight('ta-hourstype', 600, 36000, 'tableau, the hours', '36 000');
    await w.shot(page, '36-tableau-hours');
    // Théo's 150 ÷ 1 350: the card flipped, the litres cancelled, « par minute » left
    await placeState((s) => s.cur?.flip && s.cur.live, null, 60000);
    await flipCard();
    await placeState((s) => s.cur.op === '×');
    await clickPiece('a-top-0');
    await placeState((s) => s.result.unit === '1/min', null, 30000);
    await w.shot(page, '37-tableau-theo2');
    await reason('ta-theo2');
    await wrongThenRight('ta-fix', '0,11', 9, 'tableau, Théo', '9');
    await copy('tableau', '38-tableau-copy');
    if (!NOVOICE) await noCut('tableau');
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
        /400/.test(await page.locator('[data-k2-end-pair]').innerText()) &&
          /8/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (400 L/min, then 8 min)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'echelle' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own objects — ONE piece of the measure, the pump's slices, the magnets' unit
    // cards — moved by hand, pressed and typed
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
        'composee',
        [
          ['the piece pulled up', () => pull('[data-drag="piece"]', 0, -30)],
          ['12 seconds typed', type('data-fc-lab-n', '12')],
          ['24 m typed', type('data-fc-lab-a', '24')],
        ],
      ],
      [
        'mesure',
        [
          ['the end of the slices pulled', () => pull('[data-drag="end"]', 60, 0)],
          ['a duration sought', press('mode')],
          ['2 700 L typed', type('data-fc-lab-v', '2700')],
        ],
      ],
      [
        'unites',
        [
          ['the first card pressed thrice', press('ua', 'ua', 'ua')],
          ['the second card pressed thrice', press('ub', 'ub', 'ub')],
          ['a number typed', type('data-fc-lab-a', '2,5')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-fc-lab="${kind}"] [data-kb-scene] [data-drag], [data-fc-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-fc-lab] [data-kb-formula] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'echelle') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__fcLong && { seen: window.__fcLong.seen, long: [...window.__fcLong.long] },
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
    const { page: tp } = await w.teacher({ uid: 9611, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['echelle', 'citerne', 'tableau']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'echelle') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-fc-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('echelle');
    await tp.waitForTimeout(250);
    await stop('tableau');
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
      heard.length > 0 && !heard.some((x) => /levier|pupitre|grande échelle|chronomètre/i.test(x)),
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
