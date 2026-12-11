// THE WALK OF « La récolte du rucher » (`honey-harvest`, lesson `decomposer-en-facteurs-premiers`): played on a running vite of this
// tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under
// 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice
// is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a student
// (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are
// kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: a separator carried onto the lot (a separator that leaves pots first, a bigger one while a
// smaller one still works) and one clicked; Inès's labels carried under his (a wrong slot first) and clicked; equal
// labels piled by a drag (unequal ones first) and by a click; a carton's piles pulled off; labels laid on two trays (a
// wrong pair first); the stall's handle dragged and its rail clicked (11 before 7 first); the sheet's fill handle dragged,
// an empty cell clicked to fill, a row clicked (a wrong row first), the prime button pressed too early; the program run.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/honey-harvest.mjs <outDir>   [HH_FROM=<place>] [HH_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'decomposer-en-facteurs-premiers';
const CHAPTER = 'nombres_calculs';
const w = createWalk('honey-harvest');

// the places' geometry, in the scene's viewBox (gameworld/honeyHarvest/field.js and places/*.js)
const SHELF = [2, 3, 5, 7, 11, 13];
const sep = (p) => [102, 162 + SHELF.indexOf(p) * 78]; // a separator's centre on the shelf
const LOT_C = [570, 355];
const inesX = (i) => 360 + i * 110;
const HIS_SLOT = (i) => [inesX(i), 300];
const HERS = (i) => [inesX(i), 440];
const bench = (i, n) => [480 + (i - (n - 1) / 2) * 92, 250];
const carton = (i, k) => [480 + (i - (k - 1) / 2) * 110, 460];
const TRAY = { A: [300, 470], B: [700, 470] };
const snap = (r) => [160, 572 - SHELF.indexOf(r) * 78]; // the stall's rail: the snap of r rows
const DIVISORS = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53];
const cellB = (d) => [409, 112 + (DIVISORS.indexOf(d) + 2) * 30 + 15]; // the remainder cell of divisor d
const fillHandle = (filled) => [514, 112 + (Math.max(filled, 1) + 1) * 30 + 30];

await w.run(async () => {
  const { page } = await w.student({ uid: 9610, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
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

  const FROM = process.env.HH_FROM ?? '';
  const NOVOICE = Boolean(process.env.HH_NOVOICE);
  const ORDER = ['', 'atelier', 'etiquettes', 'etal', 'bureau', 'rush', 'teacher'];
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
          const s = document.querySelector('[data-k2-place]')?.hhState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.hhState?.() ?? null);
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
      return [...document.querySelectorAll('.k2-dock, .hh-q, .k2-q, .k2-copy, .hh-plate')]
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
      const z = document.querySelector('[data-k2-place] [data-hh-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-hh-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'atelier') {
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
      // a word is clicked in ITS hole (the p-th pick): « est » and « n’est pas » come back in two holes of one copy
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
      /3\s?150 pots/.test(hookText) && /3\s?136 pots/.test(hookText),
      'the opening question: the two apiaries are drawn with their lots (3 150 and 3 136 pots)',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-moulin');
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
    await ride('atelier');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  /** A lot shared to its end: each separator in turn (`how`: 'drag' or 'click'), the lot followed in the state. */
  const shareAll = async (list, how = []) => {
    for (const [k, p] of list.entries()) {
      await placeState((s) => !s.busy && s.mode !== null);
      if (how[k] === 'drag') await drag(sep(p), LOT_C);
      else await clickAt(sep(p));
      await placeState((s, n) => s.labels.length === n && !s.busy, k + 1, 20000);
    }
  };

  // ── « L’atelier »: separators on the lot, in the order of the shelf ──
  if (from('atelier')) {
    await until(() => window.__k2.scene() === 'atelier', null, 60000);
    await placeState((s) => s.mode === 'free' && s.n === 60, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-atelier');
    await noCover('atelier');
    await dark('atelier');
    await zeroSize('atelier');
    // 7 carried onto 60: the pots fall in 7, and 4 are left over — it STAYS on the table till his next separator
    await drag(sep(7), LOT_C);
    await said(/Il reste 4 pots/, 'atelier: a separator that leaves pots is told by what is left');
    await page.waitForTimeout(300);
    await w.shot(page, '12-atelier-left');
    await page.waitForTimeout(2500);
    w.check(
      await page.evaluate(() => {
        const s = document.querySelector('[data-k2-place]').hhState();
        return s.split === 7 && !s.busy && !!document.querySelector('[data-hh-split="7"] [data-hh-rest="4"]');
      }),
      'atelier: a sharing that leaves pots over stays on the table, its leftover counted',
    );
    await shareAll([5, 2, 3, 2], ['drag', 'click', 'drag', 'click']);
    await page.waitForTimeout(900);
    w.check(
      (await page.evaluate(() =>
        [...document.querySelectorAll('[data-hh-aside]')].map((e) => e.dataset.hhAside).join(),
      )) === '4x12,1x6,2x2,1x1',
      'atelier: the parts set aside are all in the reserve, with their count',
    );
    await w.shot(page, '13-atelier-sixty');
    // 84 in the order of the shelf: a 3 while the 2 still works is told
    await placeState((s) => s.mode === 'order' && s.n === 84, null, 60000);
    await drag(sep(3), LOT_C);
    await said(/Le 2 marche encore/, 'atelier: a bigger separator while a smaller one works is told');
    await shareAll([2, 2, 3, 7], ['drag', 'click', 'click', 'drag']);
    await reason('at-dire1', true);
    await reason('at-dire2', true);
    // PRÉVOIR: 13 for 91 works, but 7 works before it — the shelf plays, another lot comes (no 7 said)
    await answer('at-pred-0', 13);
    await said(/plus petit marche avant/, 'atelier: a later separator is told as later');
    await wrongNotFollowedByRight('atelier, a prediction', '7');
    await w.shot(page, '14-atelier-prediction');
    await answer('at-pred-1', 5);
    // 495 in cartons: 2 leaves one pot, then 3, 3, 5, 11
    await placeState((s) => s.mode === 'order' && s.n === 495, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '15-atelier-big');
    await clickAt(sep(2));
    await said(/Il reste 1 pot/, 'atelier: 495 shared by 2 leaves one pot');
    await placeState((s) => !s.busy && s.labels.length === 0, null, 10000);
    await shareAll([3, 3, 5, 11], ['click', 'click', 'click', 'click']);
    // Inès's labels under his: a wrong slot first, then by drag and by click
    await placeState((s) => s.mode === 'ines', null, 60000);
    await page.waitForTimeout(300);
    await drag(HERS(0), HIS_SLOT(0));
    await said(/attend une autre étiquette/, 'atelier: a label under another number is refused');
    await w.shot(page, '16-atelier-ines');
    await drag(HERS(0), HIS_SLOT(3));
    await placeState((s) => s.hers[0] === 3);
    await clickAt(HERS(1));
    await drag(HERS(2), HIS_SLOT(0));
    await clickAt(HERS(3));
    await placeState((s) => s.hers.every((x) => x !== null));
    await reason('at-sacha', true);
    w.check(
      await page.evaluate(() => {
        const s = document.querySelector('[data-k2-place]').hhState();
        return s.n === 60 && !s.labels.length && !s.aside.length;
      }),
      'atelier: Sacha’s lot carries nothing of the lot before',
    );
    await w.shot(page, '17-atelier-sacha');
    await copy('atelier', '18-atelier-copy');
    if (!NOVOICE) await noCut('atelier');
  }

  // ── « L’étiqueteuse »: piles, a carton opened, powers, two trays ──
  if (from('etiquettes')) {
    if (FROM !== 'etiquettes') await ride('etiquettes');
    await until(() => window.__k2.scene() === 'etiquettes', null, 60000);
    await placeState((s) => s.mode === 'pile' && s.piles.length === 5, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '21-etiquettes');
    await noCover('etiquettes');
    await dark('etiquettes');
    await zeroSize('etiquettes');
    // a 2 on a 3: refused; then the 2s piled (a drag, a click), the 3s by a drag
    await drag(bench(0, 5), bench(3, 5));
    await said(/que des étiquettes égales/, 'etiquettes: unequal labels do not pile');
    await drag(bench(1, 5), bench(0, 5));
    await placeState((s) => s.piles.join() === '2^2,2^1,3^1,3^1');
    await clickAt(bench(1, 4));
    await placeState((s) => s.piles.join() === '2^3,3^1,3^1');
    await drag(bench(2, 3), bench(1, 3));
    await placeState((s) => s.piles.join() === '2^3,3^2');
    await w.shot(page, '22-etiquettes-piled');
    // the carton: its piles pulled off its label (a drag, a click, a drag), then its pots typed
    await placeState((s) => s.mode === 'open', null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '23-etiquettes-carton');
    await drag(carton(0, 3), [480, 250]);
    await placeState((s) => s.carton?.[0] === true);
    await clickAt(carton(1, 3));
    await placeState((s) => s.carton?.[1] === true);
    await drag(carton(2, 3), [480, 250]);
    await wrongThenRight('et-pots', 120, 180, 'etiquettes, the carton');
    await reason('et-dire', true);
    // PRÉVOIR: 2³ read as 2 × 3 — the carton opens, his 6 is told; another carton
    await answer('et-pred-0', 6);
    await said(/compte ses boîtes/, 'etiquettes: an exponent read as a product is told by the open carton');
    await wrongNotFollowedByRight('etiquettes, a prediction', '8');
    await page.waitForTimeout(400);
    await w.shot(page, '24-etiquettes-opened');
    await answer('et-pred-1', 9);
    // 1 400: six labels piled by clicks, its exponents typed
    await placeState((s) => s.mode === 'pile' && s.piles.length === 6, null, 60000);
    await clickAt(bench(0, 6));
    await placeState((s) => s.piles.length === 5);
    await clickAt(bench(1, 5));
    await placeState((s) => s.piles.length === 4);
    await clickAt(bench(1, 4));
    await placeState((s) => s.piles.join() === '2^3,5^2,7^1');
    await wrongThenRight('et-exp-2', 2, 3, 'etiquettes, an exponent');
    await answer('et-exp-5', 2);
    await reason('et-sacha', true);
    // two trays: 2, 2 on one and 7, 7 on the other is refused; then 2 and 7 on each — 14 × 14
    await placeState((s) => s.mode === 'trays' && s.loose.length === 4, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '25-etiquettes-trays');
    await drag(bench(0, 4), TRAY.A);
    await drag(bench(1, 4), TRAY.A);
    await drag(bench(2, 4), TRAY.B);
    await drag(bench(3, 4), TRAY.B);
    await said(/ne portent pas les mêmes/, 'etiquettes: two different trays are refused');
    await placeState((s) => s.mode === 'trays' && s.loose.every((x) => x === null), null, 10000);
    await drag(bench(0, 4), TRAY.A);
    await clickAt(bench(1, 4));
    await clickAt(bench(2, 4));
    await clickAt(bench(3, 4));
    await said(/14 \\times 14|un carré plein/, 'etiquettes: two identical trays build the square of 196');
    await page.waitForTimeout(400);
    await w.shot(page, '26-etiquettes-square');
    await placeState((s) => s.mode === 'trays' && s.loose.length === 5, null, 60000);
    for (let i = 0; i < 5; i += 1) await clickAt(bench(i, 5));
    await said(/sans partenaire/, 'etiquettes: 72 cannot make two identical trays');
    await copy('etiquettes', '27-etiquettes-copy');
    if (!NOVOICE) await noCut('etiquettes');
  }

  // ── « L’étal »: full rows, the line of the square ──
  if (from('etal')) {
    if (FROM !== 'etal') await ride('etal');
    await until(() => window.__k2.scene() === 'etal', null, 60000);
    await placeState((s) => s.mode === 'try' && s.n === 91, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '31-etal');
    await noCover('etal');
    await dark('etal');
    await zeroSize('etal');
    await drag(snap(2), snap(3));
    await said(/il reste 1 pot/, 'etal: 3 rows of 91 leave one pot');
    await w.shot(page, '32-etal-rest');
    await clickAt(snap(7));
    await placeState((s) => s.mode === null, null, 10000);
    await w.shot(page, '33-etal-full');
    // 97: 2, 3, 5 tried; 11 before 7 is refused; then 7, then 11 crosses the line of the square
    await placeState((s) => s.mode === 'try' && s.n === 97, null, 60000);
    for (const r of [2, 3, 5]) {
      await clickAt(snap(r));
      await placeState((s, r) => s.tries.some((t) => t[0] === r), r);
    }
    await clickAt(snap(11));
    await said(/plus petites/, 'etal: 11 rows before 7 is refused');
    await drag(snap(11), snap(7));
    await placeState((s) => s.tries.some((t) => t[0] === 7));
    await clickAt(snap(11));
    await said(/déjà essayé/, 'etal: 11 rows cross the line of the square');
    await page.waitForTimeout(300);
    await w.shot(page, '34-etal-crossed');
    await reason('ea-dire', true);
    // PRÉVOIR: 7 for 127 stops too early (11 × 11 = 121) — the stall plays, another lot (no 11 said)
    await answer('ea-pred-0', 7);
    await said(/reste à essayer/, 'etal: a prediction that stops too early is told');
    await wrongNotFollowedByRight('etal, a prediction', '11');
    await w.shot(page, '35-etal-prediction');
    await answer('ea-pred-1', 7);
    await reason('ea-sacha', true);
    await placeState((s) => s.mode === 'try' && s.n === 221, null, 60000);
    await clickAt(snap(11));
    await said(/il reste 1 pot/, 'etal: 11 rows of 221 leave one pot');
    await drag(snap(11), snap(13));
    await said(/13 \\times 17|Sacha s’était arrêté/, 'etal: 221 = 13 × 17');
    await w.shot(page, '36-etal-221');
    await copy('etal', '37-etal-copy');
    if (!NOVOICE) await noCut('etal');
  }

  // ── « Le bureau »: the spreadsheet of remainders, the program ──
  if (from('bureau')) {
    if (FROM !== 'bureau') await ride('bureau');
    await until(() => window.__k2.scene() === 'bureau', null, 60000);
    await page.waitForSelector('[data-k2-input="bu-b1"]', { timeout: 60000 });
    await w.shot(page, '41-bureau');
    await noCover('bureau');
    await dark('bureau');
    await zeroSize('bureau');
    await answer('bu-b1', 2413);
    await said(/pas le nombre du lot/, 'bureau: another number in B1 is told');
    await answer('bu-b1', 2431);
    await placeState((s) => s.mode === 'work' && s.N === 2431);
    // the fill handle DRAGGED down to the row of 11
    await drag(fillHandle(0), cellB(11));
    await placeState((s) => s.filled >= 5);
    await w.shot(page, '42-bureau-filled');
    await clickAt(cellB(7));
    await said(/le reste est 2/, 'bureau: a row whose remainder is not 0 is told by its remainder');
    await clickAt(cellB(11));
    await placeState((s) => s.N === 221 && s.filled === 0);
    // an empty cell CLICKED fills down to it; then the row of 13
    await clickAt(cellB(13));
    await placeState((s) => s.filled >= 6);
    await clickAt(cellB(13));
    await placeState((s) => s.N === 17);
    await btn('bu-prime');
    await said(/jusqu’à la ligne du carré/, 'bureau: « premier » before the column is filled is refused');
    await clickAt(cellB(3));
    await placeState((s) => s.filled >= 2);
    await w.shot(page, '43-bureau-seventeen');
    await btn('bu-prime');
    await placeState((s) => s.mode === null && s.chain.join() === '11,13,17', null, 20000);
    await reason('bu-dire', true);
    // PRÉVOIR: 13 for 3 553 — its remainder is not 0; another lot (no 11 said)
    await answer('bu-pred-0', 13);
    await said(/le reste n’est pas 0/, 'bureau: a wrong row is told');
    await wrongNotFollowedByRight('bureau, a prediction', '11');
    await page.waitForTimeout(800);
    await w.shot(page, '44-bureau-prediction');
    await answer('bu-pred-1', 13);
    // the program: two steps by hand, then to the end
    await btn('bu-step');
    await btn('bu-step');
    await placeState((s) => s.run && s.run.d === 3);
    await w.shot(page, '45-bureau-program');
    await btn('bu-run');
    // the program plays its steps one by one (140 ms each): Zéro speaks when it ends
    await placeState((s) => s.run && s.run.done, null, 30000);
    await said(/3, 7, 13 et 17/, 'bureau: the program finds 3, 7, 13 and 17');
    await reason('bu-sacha', true);
    await placeState((s) => s.mode === 'work' && s.N === 3127, null, 60000);
    await clickAt(cellB(53));
    await placeState((s) => s.filled === 16);
    await clickAt(cellB(53));
    await said(/53 et 59/, 'bureau: 3 127 is 53 × 59');
    await w.shot(page, '46-bureau-53');
    await copy('bureau', '47-bureau-copy');
    if (!NOVOICE) await noCut('bureau');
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
    if (!FROM) {
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
      w.check(
        /56/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (3 136 = 56 × 56)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'atelier' ? await page.locator('[data-k2-end-key]').count() : 0;
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-hh-lab-x]', { timeout: 15000 });
      await page.locator('[data-hh-lab-x]').fill(['126', '360', '221', '1147'][k]);
      await page.waitForTimeout(250);
      await w.shot(page, `63-fiche-lab-${k}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'atelier')
      w.check(keys === 4, `the end: the four windows open with their live lab (${keys})`);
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
    const { page: tp } = await w.teacher({ uid: 9611, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['atelier', 'etiquettes', 'etal', 'bureau']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'atelier') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-hh-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of a former world opens NO world — the lesson's home
  {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=archipel`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, '?monde=archipel opens no former world: the lesson’s home');
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world.png` });
  }
});
