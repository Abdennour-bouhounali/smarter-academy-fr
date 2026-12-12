// THE WALK OF « Une journée sur l’île » (`island-day`, lesson `calculer-avec-des-fractions`): played on a running vite
// of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no
// text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no
// control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop)
// and as a student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the
// ride (pure play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse; GAME_WORLD.md §0bis). Here: a
// tool carried onto the bread (a tool the order's words do not call first) and clicked; the third slice carried; the
// deck's lane reel slid, a middle lane clicked, the cross lines' end slid off the cars and back over them; the sea's
// surface slid; a tide tile carried onto its neighbour, a sign clicked (a sign behind a bracket first, a height
// multiplied first). A fraction is typed in two boxes (a negative bottom, a 0, a fraction not yet irreducible first).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/island-day.mjs <outDir>   [IY_FROM=<place>] [IY_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'calculer-avec-des-fractions';
const CHAPTER = 'nombres_calculs';
const w = createWalk('island-day');

// the places' geometry, in the scene's viewBox (gameworld/islandDay/field.js)
const BOARD = { x: 96, w: 856, rowB: 312, rowR: 376, x0: 104, px: 240, rh: 44 };
const DECK = { x: 100, y: 150, w: 840, h: 420, laneX: 80 };
const laneY = (k, b) => DECK.y + (k * DECK.h) / b;
const rowX = (k, d) => DECK.x + (k * DECK.w) / d;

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
    // the brevet page and Zéro's verdict are read TOGETHER: neither lies on the other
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
  /** Every field and button of the console stands inside its card (a row of two fields was once wider than it). */
  const dockHolds = async (where) => {
    const out = await page.evaluate(() => {
      const d = document.querySelector('.k2-dock')?.getBoundingClientRect();
      return [...document.querySelectorAll('.k2-dock input, .k2-dock button, .k2-dock .katex')]
        .filter((n) => n.offsetParent)
        .filter((n) => n.getBoundingClientRect().right > d.right + 1 || n.getBoundingClientRect().left < d.left - 1)
        .map((n) => n.className || n.dataset.k2Input);
    });
    w.check(out.length === 0, `${where}: the console holds its fields${out.length ? ` (out: ${out.join(' ')})` : ''}`);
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
    w.check(
      !new RegExp(`(?<![0-9])${right}(?![0-9])`).test(text),
      `${where}: after a wrong answer, the right one (${right}) is not shown`,
    );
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

  const FROM = process.env.IY_FROM ?? '';
  const NOVOICE = Boolean(process.env.IY_NOVOICE);
  const ORDER = ['', 'planche', 'pont', 'chaussee', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  /** A number typed in a field (the console's), nothing pressed. */
  const type = async (id, v) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 });
    await f.fill(String(v));
  };
  /** A number typed in a field, then its « Valider ✓ ». */
  const answer = async (id, v) => {
    await type(id, v);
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
          const s = document.querySelector('[data-k2-place]')?.iyState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.iyState?.() ?? null);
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
  /** The centre of a thing of the scene on the screen. */
  const centre = async (sel) => {
    const b = await page.locator(`[data-k2-place] ${sel}`).first().boundingBox();
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  const said = async (re, what) => {
    // a sentence may follow another one that is given the time to be read
    await page
      .waitForFunction(
        ([src, flags]) => new RegExp(src, flags).test(document.querySelector('[data-k2-say-text]')?.innerText ?? ''),
        [re.source, re.flags],
        { timeout: 5000 },
      )
      .catch(() => {});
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
      return [...document.querySelectorAll('.k2-dock, .iy-q, .k2-q, .k2-copy, .iy-formula, .iy-lines')]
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
      const z = document.querySelector('[data-k2-place] [data-iy-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-iy-person]')?.getBoundingClientRect().height ?? 0;
      return [z, p];
    });
    w.check(
      r[0] > 0 && (r[1] === 0 || r[0] / r[1] > 0.7),
      `${where}: Zéro at his size (${Math.round(r[0])} px, a person ${Math.round(r[1])} px)`,
    );
  };
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'planche') {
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
      let p = 0;
      for (const r of right) {
        if (/^-?[\d,.]+$/.test(r)) {
          await inputs.nth(k).fill(wrong && k === 0 ? String(Number(r.replace(',', '.')) + 1) : r);
          k += 1;
        } else {
          await page
            .locator('[data-k2-copy] .k2-pick')
            .nth(p)
            .locator(`[data-k2-word="${r.replace(/"/g, '\\"')}"]`)
            .click();
          p += 1;
        }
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

  const stateNow = () => page.evaluate(() => document.querySelector('[data-k2-place]').iyState());
  /** What he did is still on the scene 2.5 s later: nothing of the place's state has changed (no timer wipes it). */
  const stays = async (where) => {
    const before = JSON.stringify(await stateNow());
    await page.waitForTimeout(2500);
    const after = JSON.stringify(await stateNow());
    w.check(
      before === after,
      `${where}: what he did is still there 2.5 s later${before === after ? '' : ` (${before} → ${after})`}`,
    );
  };
  /** A missed prediction: it waits for HIS button, then the next case comes. */
  const nextCase = async (id, where) => {
    await page.waitForSelector(`[data-k2-btn="${id}-next"]`, { timeout: 30000 });
    await stays(where);
    await btn(`${id}-next`);
  };

  await until(() => window.__k2?.scene());
  // Zéro's card is four lines at most: every text it shows in the whole walk is measured
  await page.evaluate(() => {
    window.__iyLong = new Map();
    const measure = () => {
      const p = document.querySelector('[data-k2-say-text]');
      if (!p?.offsetParent) return;
      const lines = Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight));
      if (lines > 4) window.__iyLong.set(p.innerText.replace(/\s+/g, ' ').slice(0, 90), lines);
    };
    new MutationObserver(() => requestAnimationFrame(measure)).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });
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
    w.check(/batterie de Chloé/.test(hookText), 'the opening question: Chloé’s full battery is drawn');
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-yes');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    w.check(
      (await page.locator('[data-k2-revise-name], [data-k2-revise]').count()) >= 1,
      'check-up: the topics to revise are listed',
    );
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('planche');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  /** A fraction typed in the two boxes of `id`, then its « Valider ✓ » (an integer: the top box alone). */
  const frac = async (id, n, d = '') => {
    await type(`${id}-n`, n);
    await type(`${id}-d`, d);
    await btn(`${id}-ok`);
  };
  /** A wrong fraction, HIS value told (the right one not shown), then the right one. */
  const fracWrongThenRight = async (id, wrong, right, where) => {
    await frac(id, ...wrong);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight(where, right.join('/'));
    await stays(`${where}, his wrong fraction`);
    await frac(id, ...right);
  };
  const tool = (id) => `[data-k2-place] [data-iy-piece="tool-${id}"]`;

  // ── « La planche à pain »: the tools on the bread ──
  if (from('planche')) {
    await until(() => window.__k2.scene() === 'planche', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-iy-tool]', { timeout: 30000 });
    await zeroSize('la planche');
    let k = 0;
    for (; k < 4; k += 1) {
      await placeState((s) => s.live && !s.busy && s.tools.length === 4 && s.result === null, k, 60000);
      const { kind } = await stateNow();
      if (k === 0) {
        await w.shot(page, '11-planche-order');
        await noCover('la planche, an order');
        await dark('la planche');
        // a tool the words do not call, CARRIED by the real mouse: it plays, its result stays, Zéro says what it did
        const other = kind === 'pince' ? 'couteau' : 'pince';
        await mouseDrag(
          await centre(`[data-iy-piece="tool-${other}"]`),
          await pt(BOARD.x + BOARD.w / 2, BOARD.rowB + 10),
        );
        await placeState((s, t) => s.result?.tool === t, other, 10000);
        await w.shot(page, '12-planche-wrong-tool');
        await wrongNotFollowedByRight('la planche, a wrong tool', 'okP');
        await placeState((s) => !s.busy, null, 10000);
        await stays('la planche, a wrong tool');
      }
      await page.locator(tool(kind)).click();
      await placeState((s, t) => s.result?.tool === t, kind, 10000);
      if (k === 0) await w.shot(page, '13-planche-right-tool');
      await placeState((s, t) => s.kind !== t || s.result === null || !s.live, kind, 60000);
    }
    // the order with one try
    await placeState((s) => s.live && !s.busy && s.result === null, null, 60000);
    await page.locator(tool((await stateNow()).kind)).click();
    // DIRE
    await reason('pl-dire1', true);
    await w.shot(page, '14-planche-dire');
    await reason('pl-dire2');
    // PRÉVOIR: an estimate, a wrong length (his mark stays), the next order, its tool, the right length
    await btn('pl-est-short');
    await type('pl-pred-0-n', '3');
    await type('pl-pred-0-d', '-4');
    await dockHolds('la planche, a fraction typed');
    await btn('pl-pred-0-ok');
    await said(/signe moins se tape en haut/, 'la planche: a negative bottom box is told');
    await type('pl-pred-0-d', '0');
    await btn('pl-pred-0-ok');
    await said(/ne peut pas être 0/, 'la planche: a bottom box at 0 is told');
    await frac('pl-pred-0', 1, 2);
    await placeState((s) => s.mark && s.mark[0] === 1 && s.mark[1] === 2, null, 10000);
    await w.shot(page, '15-planche-predict-miss');
    await wrongNotFollowedByRight('la planche, a missed prediction', '3/4');
    await nextCase('pl-pred-0', 'la planche, a missed prediction');
    await placeState((s) => s.live && !s.busy, null, 30000);
    const p1 = (await stateNow()).kind;
    const bad = p1 === 'pince' ? 'gabarit' : 'pince';
    await page.locator(tool(bad)).click();
    await placeState((s, t) => s.result?.tool === t, bad, 10000);
    await placeState((s) => !s.busy, null, 10000);
    await page.locator(tool(p1)).click();
    const p1Right = { pince: ['9', '8'], couteau: ['19', '12'], gabarit: ['6'], peigne: ['3', '4'] }[p1];
    await frac('pl-pred-1', ...p1Right);
    await w.shot(page, '16-planche-predict-ok');
    // VARIER: 6 equal sandwiches (a tool that cannot share first), the slices of Malo's piece, Théo
    await placeState((s) => s.live && s.tools.length === 4, null, 60000);
    await page.locator(tool('gabarit')).click();
    await said(/gabarit compte/, 'la planche: the gabarit cannot share a piece');
    await page.locator(tool('peigne')).click();
    await frac('pl-rev', 6, 16);
    await said(/Plus simple/, 'la planche: 6/16 is right, not yet irreducible');
    await w.shot(page, '17-planche-simpler');
    await frac('pl-rev', 3, 8);
    await reason('pl-trap', true);
    await placeState((s) => s.slices && !s.slices.carried, null, 30000);
    await w.shot(page, '18-planche-slices');
    await mouseDrag(await centre('[data-iy-piece="slice"]'), await pt(BOARD.x0 + 2.5 * 40, BOARD.rowB + 22));
    await placeState((s) => !s.slices, null, 10000);
    await fracWrongThenRight('pl-trap-len', ['2', '3'], ['1', '2'], 'la planche, Malo’s piece');
    await reason('pl-theo', true);
    await placeState((s) => s.live && s.tools.length === 1, null, 30000);
    await page.locator(tool('peigne')).click();
    await w.shot(page, '19-planche-theo');
    await copy('la planche', '20-planche-copy');
    if (!NOVOICE) await noCut('planche');
  }

  // ── « Le pont-garage »: the reels, the cars' lane, the campers' rows, the end of the cross lines ──
  const cell = (lane, row) => page.locator(`[data-k2-place] [data-iy-cell="${lane}-${row}"]`).click();
  if (from('pont')) {
    if (FROM !== 'pont') await ride('pont');
    await until(() => window.__k2.scene() === 'pont', null, 60000);
    await page.waitForSelector('[data-k2-input="po-lanes"]', { timeout: 60000 });
    await zeroSize('le pont');
    await w.shot(page, '21-pont-lanes');
    await noCover('le pont, the lanes');
    // the lane reel slid by the real mouse from 2 to 3 lanes
    await mouseDrag(await centre('[data-iy-handle="lanes"]'), await pt(DECK.laneX, DECK.y + DECK.h / 4));
    await placeState((s) => s.b === 3, null, 5000);
    await cell(1, 0);
    await said(/voie du bord/, 'le pont: a middle lane is not the cars’ lane');
    await cell(0, 0);
    await placeState((s) => s.car === 0, null, 5000);
    await type('po-rows', 5);
    await placeState((s) => s.d === 5, null, 5000);
    await cell(1, 0);
    await cell(1, 1);
    await btn('po-load');
    await placeState((s) => s.counts.clash > 0, null, 5000);
    await w.shot(page, '22-pont-clash');
    await wrongNotFollowedByRight('le pont, campers on the cars', 'Les camping-cars rentrent');
    // the cross lines' end slid off the cars' lane
    await mouseDrag(await centre('[data-iy-handle="end"]'), await pt(rowX(1, 5) - 30, laneY(1, 3)));
    await placeState((s) => s.from === 1, null, 5000);
    await btn('po-load');
    await placeState((s) => s.loaded && s.counts.campers === 4, null, 10000);
    await w.shot(page, '23-pont-loaded');
    // the proof: the end slid back over the cars, the WHOLE deck in 15 cells
    await placeState((s) => s.gripLive, null, 30000);
    await mouseDrag(await centre('[data-iy-handle="end"]'), await pt(rowX(1, 5) - 30, laneY(0, 3)));
    await page.waitForSelector('[data-k2-input="po-part-n"]', { timeout: 10000 });
    await w.shot(page, '24-pont-fifteen');
    await fracWrongThenRight('po-part', ['11', '15'], ['4', '15'], 'le pont, the campers’ part');
    await frac('po-free', 6, 15);
    await said(/2 rangées entières/, 'le pont: 6/15 regroups into 2 rows of 5');
    await frac('po-free', 2, 5);
    // 560 m²
    await type('po-lanes', 4);
    await placeState((s) => s.b === 4, null, 5000);
    await cell(3, 0);
    await placeState((s) => s.car === 3, null, 5000);
    await wrongThenRight('po-cars', 150, 140, 'le pont, the cars’ area');
    await answer('po-left', 420);
    await type('po-rows', 5);
    await mouseDrag(await centre('[data-iy-handle="end"]'), await pt(rowX(1, 5) - 30, laneY(3, 4)));
    await placeState((s) => s.to === 2, null, 5000);
    await cell(0, 0);
    await cell(0, 1);
    await btn('po-load');
    await placeState((s) => s.loaded && !s.crossLive, null, 10000);
    await w.shot(page, '25-pont-area');
    await wrongThenRight('po-camp', 224, 168, 'le pont, 2/5 of the whole');
    await answer('po-still', 252);
    await frac('po-share', 3, 10);
    await reason('po-dire1', true);
    await reason('po-dire2');
    await btn('po-est-more');
    await frac('po-pred-0', 1, 2);
    await w.shot(page, '26-pont-predict-miss');
    await nextCase('po-pred-0', 'le pont, a missed prediction');
    await page.waitForSelector('[data-k2-input="po-pred-1-n"]', { timeout: 60000 });
    await dockHolds('le pont, a fraction to type');
    await frac('po-pred-1', 1, 8);
    // VARIER
    await page.waitForSelector('[data-iy-cell="0-0"]', { timeout: 60000 });
    await placeState((s) => s.loaded && s.b === 4, null, 60000);
    await page.waitForFunction(
      () => /restait après les voitures/.test(document.querySelector('.k2-dock')?.innerText ?? ''),
      null,
      { timeout: 60000 },
    );
    await cell(0, 0);
    await said(/pas ce qui restait/, 'le pont: the cars’ lane is not what was left');
    await cell(1, 0);
    await frac('po-rev', 2, 5);
    await btn('po-trap-full');
    await page.waitForSelector('[data-k2-input="po-lanes"]', { timeout: 60000 });
    await cell(0, 0);
    await type('po-rows', 2);
    await mouseDrag(await centre('[data-iy-handle="end"]'), await pt(rowX(1, 2) - 30, laneY(1, 2)));
    await placeState((s) => s.from === 1, null, 5000);
    await cell(1, 0);
    await btn('po-load');
    await placeState((s) => s.loaded && s.counts.free === 1, null, 10000);
    await w.shot(page, '27-pont-trap');
    await reason('po-theo', true);
    await page.waitForSelector('[data-k2-input="po-lanes"]', { timeout: 60000 });
    await type('po-lanes', 5);
    await placeState((s) => s.b === 5, null, 5000);
    await cell(0, 0);
    await type('po-rows', 4);
    await mouseDrag(await centre('[data-iy-handle="end"]'), await pt(rowX(1, 4) - 30, laneY(1, 5)));
    await placeState((s) => s.from === 1, null, 5000);
    for (const r of [0, 1, 2]) await cell(1, r);
    await btn('po-load');
    await placeState((s) => s.loaded && !s.crossLive, null, 10000);
    await w.shot(page, '28-pont-theo');
    await copy('le pont', '29-pont-copy');
    if (!NOVOICE) await noCut('pont');
  }

  // ── « La chaussée »: the tide card's tiles fused, the sea on the gauge ──
  const op = (k) => page.locator(`[data-k2-place] [data-iy-op="${k}"]`).click();
  const tile = (k) => `[data-iy-piece="tile-${k}"]`;
  if (from('chaussee')) {
    if (FROM !== 'chaussee') await ride('chaussee');
    await until(() => window.__k2.scene() === 'chaussee', null, 60000);
    await placeState((s) => s.live, null, 90000);
    await zeroSize('la chaussée');
    await w.shot(page, '31-chaussee-card');
    await noCover('la chaussée');
    // left to right first: the + (a right value for it), then the height multiplied — the card is laid again
    await op(1);
    await frac('ch-v-1', -7, 12);
    await placeState((s) => s.live && s.tokens.length === 3, null, 20000);
    await op(1);
    await said(/redescend/, 'la chaussée: the height multiplied sends the sea down');
    await w.shot(page, '32-chaussee-order-down');
    await placeState((s) => s.live && s.tokens.length === 5, null, 30000);
    await w.check(
      (await stateNow()).marks.length >= 2,
      'la chaussée: his marks stay on the gauge after the card is laid again',
    );
    // the product: a tile CARRIED by the real mouse onto its neighbour
    await mouseDrag(await centre(tile(4)), await centre(tile(2)));
    await fracWrongThenRight('ch-v-2', ['1', '2'], ['1'], 'la chaussée, the rise');
    await placeState((s) => s.live && s.tokens.length === 3, null, 20000);
    await w.shot(page, '33-chaussee-rise');
    await op(1);
    await frac('ch-v-3', -1, 4);
    await said(/traverse/, 'la chaussée: the sea is under the road');
    // the range
    await placeState((s) => s.live && s.tokens.length === 9, null, 60000);
    await op(7);
    await said(/parenthèse est un seul nombre/, 'la chaussée: a sign behind a bracket is refused');
    await op(4);
    await frac('ch-v-1', 1, 3);
    await said(/Enlever un nombre négatif/, 'la chaussée: the lost minus sign is told');
    await frac('ch-v-1', 2);
    await placeState((s) => s.live && s.tokens.length === 5, null, 20000);
    await op(3);
    await frac('ch-v-2', 1, 2);
    await w.shot(page, '34-chaussee-twelfths');
    await placeState((s) => s.live && s.tokens.length === 3, null, 20000);
    await op(1);
    await frac('ch-v-3', -1, 3);
    // an hour of tide: 6/8, the « gros » ticks
    await placeState((s) => s.live && s.tokens.length === 5, null, 60000);
    await op(3);
    await frac('ch-v-1', 6, 8);
    await btn('ch-coarse');
    await placeState((s) => s.coarse, null, 5000);
    await w.shot(page, '35-chaussee-coarse');
    await frac('ch-v-1', 3, 4);
    await placeState((s) => s.live && s.tokens.length === 3, null, 20000);
    await op(1);
    await frac('ch-v-2', 1, 4);
    await said(/attendra/, 'la chaussée: the sea covers the road');
    await reason('ch-dire1', true);
    await reason('ch-dire2');
    // PRÉVOIR: the sea's surface slid, then the height typed
    await btn('ch-pred-0-est').catch(() => {});
    await placeState((s) => !s.busy, null, 10000);
    await frac('ch-pred-0', 0);
    await w.shot(page, '36-chaussee-predict-miss');
    await nextCase('ch-pred-0', 'la chaussée, a missed prediction');
    await page.waitForSelector('[data-iy-handle="sea"]', { state: 'attached', timeout: 10000 });
    await mouseDrag(await centre('[data-iy-handle="sea"]'), await pt(520, 390 + 150 * (5 / 6)));
    await btn('ch-pred-1-est');
    await frac('ch-pred-1', -5, 6);
    // VARIER: the brackets; without them first
    await btn('ch-run');
    await said(/ne finit pas/, 'la chaussée: without brackets the sea does not end at −1/3');
    await w.shot(page, '37-chaussee-brackets-no');
    await page.locator(`[data-k2-place] ${tile(2)}`).click();
    await page.locator(`[data-k2-place] ${tile(4)}`).click();
    await placeState((s) => s.tokens.length === 9, null, 5000);
    await btn('ch-run');
    await said(/même marnage/, 'la chaussée: (7/6 + 5/6) × 1/4 ends at −1/3');
    await placeState((s) => s.live && s.tokens.length === 7 && s.tokens[0] === '(', null, 60000);
    await op(5);
    await said(/parenthèse passe avant/, 'la chaussée: the trap’s product is refused');
    await op(2);
    await frac('ch-v-1', 1, 4);
    await placeState((s) => s.live && s.tokens.length === 3, null, 20000);
    await op(1);
    await frac('ch-v-2', 1, 6);
    await reason('ch-theo', true);
    await placeState((s) => s.live && s.tokens.length === 5, null, 30000);
    await op(3);
    await frac('ch-v-1', 1, 3);
    await placeState((s) => s.live && s.tokens.length === 3, null, 20000);
    await op(1);
    await frac('ch-v-2', -1, 3);
    await w.shot(page, '38-chaussee-theo');
    await copy('la chaussée', '39-chaussee-copy');
    if (!NOVOICE) await noCut('chaussee');
  }

  if (from('rush')) {
    if (FROM !== 'rush') await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '60-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`);
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    await w.shot(page, '60b-rush-problem');
    await noCover('the last round, the problem');
    await copy('the last round', '61-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    if (!FROM)
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'planche' ? await page.locator('[data-k2-end-key]').count() : 0;
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-iy-lab-out]', { timeout: 15000 });
      await w.shot(page, `63-fiche-lab-${k}`);
      const out = () => page.locator('[data-iy-lab-out]').innerText();
      const before = `${await out()}|${await page.locator('[data-kb-scene]').innerHTML()}`;
      const grip = await page.locator('[data-kb-scene] [data-drag]').first().boundingBox();
      const [gx, gy] = [grip.x + grip.width / 2, grip.y + grip.height / 2];
      await page.mouse.move(gx, gy);
      await page.mouse.down();
      // the bread's end to the right; the deck's lines' end UP over the cars; the sea's rise up
      await page.mouse.move(k === 0 ? gx + 80 : gx, k === 0 ? gy : gy + (k === 1 ? -120 : -60), { steps: 6 });
      await page.mouse.up();
      await page.waitForTimeout(300);
      w.check(
        `${await out()}|${await page.locator('[data-kb-scene]').innerHTML()}` !== before,
        `the bench ${k + 1}: the scene answers his hand`,
      );
      const press = page.locator('[data-kb-scene] [data-press]').last();
      if (await press.count()) await press.click();
      await w.shot(page, `64-fiche-lab-${k}-moved`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'planche')
      w.check(keys === 3, `the end: the three windows open with their live lab (${keys})`);
  }

  {
    const long = (await page.evaluate(() => [...window.__iyLong])).filter(([t]) => !t.startsWith('Les colis roulent'));
    w.check(long.length === 0, `Zéro's card is four lines at most${long.map(([t, n]) => `\n    ${n}: ${t}`).join('')}`);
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

  // ── a TEACHER opens each stage straight from the map, with the real button ──
  {
    const { page: tp } = await w.teacher({ uid: 9621, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['planche', 'pont', 'chaussee']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'planche') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-iy-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of a former world opens NO world — the lesson's home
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
