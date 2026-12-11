// THE WALK OF « La pesée des cartables » (`schoolbag-day`, lesson `histogramme`): played on a running vite of this tree, the API doubled in the
// browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px, no raw formula). The
// rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is cut; a wrong answer is
// never followed by the right one shown; the map as a teacher (every stop) and as a student (the stops reached); the lab
// opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are kit2d's (Ligne Express's);
// the voice's words light up in the text shown for each line, and no line said has timings of another wording.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle: the
// owner could not move the hauban's pieces while a handle laid them, green; GAME_WORLD.md §0bis).
// Here: the token carried above its column (a wrong column first) and a column clicked; the dashed lid dragged; the
// strip cut by a click between two squares and its piece carried onto its class (a piece of two classes first); the
// raw sheet's labels tapped; the poster's edge pulled and the late bag carried; the frame's handles dragged and its
// rail clicked; the square of magnets carried onto the plateau; the calculator typed (a wrong division first).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/schoolbag-day.mjs <outDir>   [SB_FROM=<place>] [SB_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'histogramme';
const CHAPTER = 'organisation_gestion_donnees_fonctions';
const w = createWalk('schoolbag-day');

// the places' geometry, in the scene's viewBox (gameworld/schoolbagDay/field.js): each board's origin and unit, the
// token's tray, the strip, the rail of the frame, the block of magnets and the plateau
const A = { gx: 430, gy: 570, u: 50 };
const B = { gx: 520, gy: 650, u: 40 };
const C = { gx: 440, gy: 640, u: 50 };
const col = (G, lo, y = G.gy - 3 * G.u) => [G.gx + G.u * (lo + 0.5), y]; // a point inside the column that opens at lo
const lidHandle = (G, lo, h) => [G.gx + G.u * (lo + 1) + 10, G.gy - G.u * h];
const TOKEN = [250, 330];
const gap = (k) => [120 + 40 * k, 170]; // between the strip's squares k − 1 and k
const piece = (from, cut) => [120 + 40 * ((from + cut) / 2), 154]; // the loose piece's centre
const LATE = [300, 270];
const EDGE = [B.gx + 8 * B.u + 26, B.gy - 160];
const rail = (kg) => [C.gx + C.u * kg, 190];
const BLOCK5 = [205, 375]; // the centre of the 5 × 5 square of magnets
const PLATEAU = [670, 400];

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

  const FROM = process.env.SB_FROM ?? '';
  const NOVOICE = Boolean(process.env.SB_NOVOICE);
  const ORDER = ['', 'pesee', 'tilleuls', 'departement', 'rush', 'teacher'];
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
        const s = document.querySelector('[data-k2-place]')?.sbState?.();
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
      return [...document.querySelectorAll('.k2-dock, .sb-q, .k2-q, .k2-copy, .sb-plate, .sb-calc')]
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
      const z = document.querySelector('[data-k2-place] [data-sb-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-sb-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'pesee') {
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
      // the lesson has no atelier of its own: the lab of the lessons before, whose return key is `data-ll-close` (the
      // workbench's carries it too)
      await page.locator('[data-k2-labhost] [data-ll-close]').first().click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    w.check(
      (await page.locator('[data-k2-card="hook"] .sb-cell').count()) === 25 + 40,
      'the opening question: the two weighings are drawn, one cell a bag (25 and 40)',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-riviere');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    // a missed topic has no lesson to send him to yet: its name alone, nothing to click
    w.check(
      (await page.locator('[data-k2-revise]').count()) === 0 &&
        (await page.locator('[data-k2-revise-name]').count()) >= 1,
      'check-up: a topic to revise with no lesson built is named, not a dead button',
    );
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('pesee');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « La pesée »: each token above its column, the others fall, a column read, the lid, the smudge ──
  if (from('pesee')) {
    const token = async (t) => {
      await placeState((s, t) => s.now === t, t, 60000);
      await page.waitForSelector('[data-k2-place] [data-sb-piece="token"]', { state: 'attached', timeout: 30000 });
      await page.waitForTimeout(250);
    };
    await until(() => window.__k2.scene() === 'pesee', null, 60000);
    await token(45);
    await w.shot(page, '11-pesee');
    await noCover('pesee');
    await dark('pesee');
    await zeroSize('pesee');
    // 4,5 kg carried above the column from 6 to 7: it glides back and the column says why
    await drag(TOKEN, col(A, 6));
    await said(/plus léger/, 'pesee: a token on a heavier column is told by ITS column');
    await placeState((s) => s.now === 45 && s.counts[2] === 0);
    await w.shot(page, '12-pesee-wrong-column');
    await drag(TOKEN, col(A, 4));
    await placeState((s) => s.counts[2] === 1);
    // 7,9 kg: a CLICK on its column drops it there (a mouse-only student)
    await token(79);
    await clickAt(col(A, 7));
    await placeState((s) => s.counts[5] === 1);
    // 6,0 kg stops under a line: the column from 5 to 6 refuses it
    await token(60);
    await page.waitForSelector('[data-k2-place] [data-sb-guide="60"]', { state: 'attached', timeout: 15000 });
    await drag(TOKEN, col(A, 5));
    await said(/s’arrête avant 6/, 'pesee: 6 kg on the column from 5 to 6 — it stops before 6');
    await w.shot(page, '13-pesee-bound');
    await drag(TOKEN, col(A, 6));
    await placeState((s) => s.counts[4] === 1);
    for (const [t, lo] of [
      [59, 5],
      [30, 3],
      [80, 8],
    ]) {
      await token(t);
      await drag(TOKEN, col(A, lo));
      await placeState((s, t) => s.now !== t, t);
    }
    await placeState((s) => s.counts.join() === '1,2,3,7,4,2,1', null, 90000);
    await page.waitForTimeout(500);
    await w.shot(page, '14-pesee-twenty');
    await answer('pe-count', 6);
    await said(/axe des masses/, 'pesee: 6 for a height is told as a number of the axis');
    await wrongNotFollowedByRight('pesee, a column', 4);
    await w.shot(page, '15-pesee-his-line');
    await noCover('pesee, a column');
    await answer('pe-count', 4);
    await wrongThenRight('pe-total', 7, 20, 'pesee, the bags');
    await reason('pe-dire1', true);
    await reason('pe-dire2', true);
    // PRÉVOIR: the lid DRAGGED to 7 writes 7 in the field; HIS lid stays, other pupils come
    await page.waitForSelector('[data-k2-input="pe-pred-0"]', { timeout: 90000 });
    await page.waitForTimeout(300);
    await drag(lidHandle(A, 6, 4), lidHandle(A, 6, 7));
    await placeState((s) => s.lid?.h === 7);
    w.check(
      (await page.locator('[data-k2-input="pe-pred-0"]').inputValue()) === '7',
      'pesee: the lid dragged writes its height in the field',
    );
    await w.shot(page, '16-pesee-lid');
    await btn('pe-pred-0-ok');
    await said(/Avec 7/, 'pesee: a prediction is told by HIS number');
    await wrongNotFollowedByRight('pesee, a prediction', 'bien vu');
    await placeState((s) => s.lid?.h === 7 && s.counts[4] === 5);
    await w.shot(page, '17-pesee-prediction-run');
    await page.waitForSelector('[data-k2-input="pe-pred-1"]', { timeout: 60000 });
    await answer('pe-pred-1', 4);
    await reason('pe-why', true);
    await answer('pe-reverse', 2);
    await said(/hauteur/, 'pesee: the height typed for a mass is told');
    await answer('pe-reverse', 7);
    await reason('pe-trap', true);
    await reason('pe-hugo', true);
    await w.shot(page, '18-pesee-hugo');
    await copy('pesee', '19-pesee-copy');
    w.check(
      (await page.locator('[data-k2-copy-table]').count()) <= 1,
      'pesee: the copy showed its table of classes once',
    );
    if (!NOVOICE) await noCut('pesee');
  }

  // ── « Les Tilleuls »: the strip cut and stood up, the raw sheet sorted, a late bag, a torn bar ──
  if (from('tilleuls')) {
    if (FROM !== 'tilleuls') await ride('tilleuls');
    await until(() => window.__k2.scene() === 'tilleuls', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-sb-gap]', { state: 'attached', timeout: 120000 });
    await page.waitForTimeout(400);
    await w.shot(page, '21-tilleuls');
    await noCover('tilleuls');
    await dark('tilleuls');
    await zeroSize('tilleuls');
    // a cut too far: the piece holds 5,0 — carried onto the class from 4 to 5, it goes back whole
    await clickAt(gap(6));
    await placeState((s) => s.cut === 6);
    await w.shot(page, '22-tilleuls-cut');
    await drag(piece(2, 6), col(B, 4));
    await said(/5 kg pile/, 'tilleuls: a piece that holds 5 kg is told by that square');
    await placeState((s) => s.cut === null && s.from === 2);
    await clickAt(gap(5));
    await placeState((s) => s.cut === 5);
    await drag(piece(2, 5), col(B, 4));
    await placeState((s) => s.counts[1] === 3 && s.from === 5);
    // the next piece: a click on it stands it up on its class (a mouse-only student)
    await clickAt(gap(12));
    await placeState((s) => s.cut === 12);
    await clickAt(piece(5, 12));
    await placeState((s) => s.counts[2] === 7);
    await clickAt(gap(16));
    await placeState((s) => s.cut === 16);
    await drag(piece(12, 16), col(B, 6));
    // the rest is one class: it is the last piece, no cut is needed
    await placeState((s) => s.counts[3] === 4 && s.cut === 18);
    await w.shot(page, '23-tilleuls-last-piece');
    await drag(piece(16, 18), col(B, 7));
    await placeState((s) => s.counts.join() === '2,3,7,4,2');
    // the raw sheet: 5,0 tapped for the class from 4 to 5; « Classe suivante » too early; then class after class
    const label = (i) => page.locator(`[data-k2-place] [data-sb-label="${i}"]`).click();
    await page.waitForSelector('[data-k2-btn="ti-next"]', { timeout: 120000 });
    await page.waitForTimeout(400);
    await w.shot(page, '24-tilleuls-sheet');
    await noCover('tilleuls, the sheet');
    await label(4);
    await said(/5 kg pile/, 'tilleuls: 5,0 tapped for the class that stops before 5 is told');
    await label(2);
    await btn('ti-next');
    await said(/Il reste/, 'tilleuls: « Classe suivante » refuses while a mass of the class is left');
    await label(8);
    await placeState((s) => s.counts[1] === 2);
    await btn('ti-next');
    for (const i of [0, 4, 7, 10]) await label(i);
    await placeState((s) => s.counts[2] === 4);
    await btn('ti-next');
    for (const i of [1, 5, 9]) await label(i);
    await btn('ti-next');
    await label(3);
    await placeState((s) => s.counts.join() === '1,2,4,3,1');
    await w.shot(page, '25-tilleuls-sorted');
    await btn('ti-next');
    await wrongThenRight('ti-sum', 14, 11, 'tilleuls, the bags');
    await reason('ti-dire', true);
    await w.shot(page, '26-tilleuls-band');
    // PRÉVOIR: a mass ticked on the sheet; 4 for the class from 6 to 7 (7,0 taken): told, another sheet
    await page.waitForSelector('[data-k2-input="ti-pred-0"]', { timeout: 90000 });
    await label(0);
    w.check(
      (await page.locator('[data-k2-place] .sb-label.is-ticked').count()) === 1,
      'tilleuls: a mass ticked on the sheet keeps its tick',
    );
    await answer('ti-pred-0', 4);
    await said(/Avec 4/, 'tilleuls: a prediction is told by HIS number');
    await wrongNotFollowedByRight('tilleuls, a prediction', 'bien vu');
    await w.shot(page, '27-tilleuls-prediction-run');
    await page.waitForSelector('[data-k2-input="ti-pred-1"]', { timeout: 60000 });
    await answer('ti-pred-1', 4);
    await reason('ti-why', true);
    await reason('ti-hugo', true);
    await w.shot(page, '28-tilleuls-hugo');
    // the late bag: the last class refuses it, leaving it aside too; the edge pulled opens a class
    await page.waitForSelector('[data-k2-place] [data-sb-piece="late"]', { state: 'attached', timeout: 90000 });
    await page.waitForTimeout(400);
    await drag(LATE, col(B, 7));
    await said(/pas plus petit que 8/, 'tilleuls: 8,4 kg on the class that stops before 8 is told');
    await btn('ti-skip');
    await said(/Ta somme/, 'tilleuls: leaving the late bag aside is told');
    await w.shot(page, '29-tilleuls-late');
    await drag(EDGE, [EDGE[0] + B.u, EDGE[1]]);
    await placeState((s) => s.wide);
    await drag(LATE, col(B, 8));
    await placeState((s) => !s.late && s.counts[5] === 1);
    await w.shot(page, '30-tilleuls-new-class');
    await wrongThenRight('ti-torn', 9, 8, 'tilleuls, the torn bar');
    await w.shot(page, '31-tilleuls-torn');
    await copy('tilleuls', '32-tilleuls-copy');
    if (!NOVOICE) await noCut('tilleuls');
  }

  // ── « Le Département »: the frame, the square copied to 100 cells, the calculator, another group ──
  if (from('departement')) {
    if (FROM !== 'departement') await ride('departement');
    const divide = async (id, a, b) => {
      const box = page.locator(`[data-sb-calc="${id}"]`);
      await box.waitFor({ timeout: 90000 });
      await box.locator('[data-sb-calc-a]').fill(String(a));
      await box.locator('[data-sb-calc-b]').fill(String(b));
      await btn(id);
    };
    await until(() => window.__k2.scene() === 'departement', null, 60000);
    await placeState((s) => s.frameLive, null, 90000);
    await page.waitForTimeout(400);
    await w.shot(page, '41-departement');
    await noCover('departement');
    await dark('departement');
    await zeroSize('departement');
    // « au moins 5 kg » with the frame from 3 to 6: a bag of the group is left outside
    await btn('de-frame-0');
    await said(/resterait dehors/, 'departement: a frame too short is told by a bag left outside');
    await drag(rail(6), rail(9));
    await drag(rail(3), rail(5));
    await placeState((s) => s.frame.join() === '5,9');
    await w.shot(page, '42-departement-frame');
    await btn('de-frame-0');
    await wrongThenRight('de-count-0', 4, 11, 'departement, the group');
    // « moins de 4 kg »: a CLICK on the rail moves the nearest handle, the other is dragged
    await placeState((s) => s.frameLive, null, 60000);
    await clickAt(rail(2));
    await drag(rail(9), rail(4));
    await placeState((s) => s.frame.join() === '2,4');
    await btn('de-frame-1');
    await answer('de-count-1', 6);
    await placeState((s) => s.frameLive, null, 60000);
    await drag(rail(4), rail(5));
    await drag(rail(2), rail(3));
    await btn('de-frame-2');
    await answer('de-count-2', 13);
    // the square of 25 magnets: one copy CARRIED onto the plateau, three by a click
    await placeState((s) => s.view === 'share' && s.copyLive, null, 120000);
    await page.waitForTimeout(400);
    await w.shot(page, '43-departement-square');
    await drag(BLOCK5, PLATEAU);
    await placeState((s) => s.copies === 1);
    for (let k = 2; k <= 4; k += 1) {
      await clickAt(BLOCK5);
      await placeState((s, k) => s.copies === k, k);
    }
    await w.shot(page, '44-departement-hundred');
    await wrongThenRight('de-cells', 11, 44, 'departement, the cells');
    // the calculator: 25 ÷ 11 is computed and told (a share over 1), 11 ÷ 100 too; then 11 ÷ 25
    await divide('de-div', 25, 11);
    await said(/dépasse 1/, 'departement: a division upside down is told');
    w.check(
      /2,273/.test(await page.locator('[data-sb-calc="de-div"] output').innerText()),
      'departement: HIS division is computed and shown',
    );
    await w.shot(page, '45-departement-calculator');
    await noCover('departement, the calculator');
    await divide('de-div', 11, 100);
    await said(/plateau/, 'departement: a division by 100 is told');
    await divide('de-div', 11, 25);
    // the collège of 40 bags: the third copy sticks out
    await placeState((s) => s.copyLive && s.copies === 0, null, 120000);
    await page.waitForTimeout(300);
    for (let k = 1; k <= 3; k += 1) {
      await clickAt([280, 360]);
      await placeState((s, k) => s.copies === k, k);
    }
    await page.waitForTimeout(600);
    await w.shot(page, '46-departement-forty');
    await divide('de-div2', 28, 40);
    await wrongThenRight('de-pct', 7, 70, 'departement, the percentage');
    await reason('de-dire1', true);
    await reason('de-dire2', true);
    // PRÉVOIR: the gauge by eye, a count off (another group), a frequency off (another group), then right
    const gauge = async (k) => {
      await page.waitForSelector(`[data-k2-btn="de-gauge-${k}"]`, { timeout: 90000 });
      await page.locator('[data-sb-range]').focus();
      for (let n = 0; n < 4; n += 1) await page.keyboard.press('ArrowRight');
      await placeState((s) => s.gauge === 70);
      if (k === 0) await w.shot(page, '47-departement-gauge');
      await btn(`de-gauge-${k}`);
    };
    await gauge(0);
    await answer('de-pcount-0', 17);
    await said(/Avec 17/, 'departement: a count off is told by HIS number');
    await gauge(1);
    await answer('de-pcount-1', 21);
    await answer('de-pshare-1', 21);
    await said(/5,25 cartables/, 'departement: a frequency off is told as bags of 25 (not a whole number)');
    await wrongNotFollowedByRight('departement, a frequency', 84);
    await w.shot(page, '48-departement-prediction-run');
    await gauge(2);
    await answer('de-pcount-2', 4);
    await answer('de-pshare-2', 16);
    await reason('de-why', true);
    await wrongThenRight('de-reverse', 76, 19, 'departement, 76 %');
    await w.shot(page, '49-departement-reverse');
    await reason('de-trap', true);
    await reason('de-hugo', true);
    await w.shot(page, '50-departement-hugo');
    await copy('departement', '51-departement-copy');
    if (!NOVOICE) await noCut('departement');
  }

  if (from('rush')) {
    if (FROM !== 'rush') await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '60-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`);
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    w.check(
      (await page.locator('[data-k2-copy] [data-k2-copy-table] tr').count()) === 3,
      'the last round: the opening problem is written with its table (the classes, two collèges)',
    );
    await w.shot(page, '60b-rush-problem');
    await noCover('the last round, the problem');
    await copy('the last round', '61-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    if (!FROM)
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'pesee' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches (owner, 2026-12-11): each window's own boards, moved by hand and typed
    const benchText = () =>
      page.evaluate(() =>
        ['[data-kb-formula]', '[data-kb-scene]', '[data-kb-say]']
          .map((q) => document.querySelector(q).textContent)
          .join(),
      );
    const pull = async (sel, dx) => {
      const b = await page.locator(sel).first().boundingBox();
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y, { steps: 8 });
      await page.mouse.up();
    };
    const press = (id) => page.locator(`[data-kb-scene] [data-press="${id}"]`).first().click();
    const BENCHES = [
      [
        'classe',
        [
          ['sliding the bag', () => pull('[data-drag="bag"]', -60)],
          ['typing 7 kg', () => page.fill('[data-sb-lab-x]', '7').then(() => page.press('[data-sb-lab-x]', 'Enter'))],
        ],
      ],
      [
        'tracer',
        [
          ['sorting a first card', () => press('card:0')],
          [
            'sorting the rest of the sheet and his bag',
            async () => {
              for (let i = 1; i < 12; i += 1) await press(`card:${i}`);
            },
          ],
        ],
      ],
      [
        'groupe',
        [
          ['pulling the bound', () => pull('[data-drag="b"]', -80)],
          [
            'typing the bound 5',
            () => page.fill('[data-sb-lab-x]', '5').then(() => page.press('[data-sb-lab-x]', 'Enter')),
          ],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-sb-lab="${kind}"] [data-kb-scene] [data-drag], [data-sb-lab="${kind}"] [data-kb-scene] [data-press]`,
        {
          timeout: 15000,
        },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-sb-lab-out] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'pesee') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    await noCut('the whole lesson');
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      v.unread.length === 0,
      `voice: every line said had its text on screen to light up (${v.unread.join(' ') || 'all'})`,
    );
    w.check(v.stale.length === 0, `voice: no stale clip (${v.stale.join(' ') || 'none'})`);
    // what a card showed with no line (a sentence built on his numbers may; a FIXED one must not — SOUND.md §7)
    console.log(`voice: ${v.misses.length} card texts without a line${v.misses.map((t) => `\n  « ${t} »`).join('')}`);
    console.log(`voice: ${v.untimed?.length ?? '?'} lines without timings: ${(v.untimed ?? []).join(' ')}`);
  }

  // ── a TEACHER opens each stage straight from the map (lessonEntry.teacherInWorld), with the real button ──
  {
    const { page: tp } = await w.teacher({ uid: 9601, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['pesee', 'tilleuls', 'departement']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'pesee') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-sb-layer="things"]', { state: 'attached', timeout: 30000 });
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
    // the home is not a world: a plain picture, its own walk (`lesson-doors.mjs`) checks that screen
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world.png` });
  }
});
