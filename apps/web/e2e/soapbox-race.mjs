// THE WALK OF « La course de caisses à savon » (`soapbox-race`, lesson `reciproque-de-thales`): played on a running vite
// of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no
// text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no
// control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop)
// and as a student (the stops reached); the stage start, the check-up's parcel run and the ride (pure play) are kit2d's
// (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — GAME_WORLD.md §0bis). Here: Ilan's
// wheel carried across the bolt (pushed on the wrong side first); the seat bar's end carried (a wrong hole first); the
// order's letters carried onto their seats (a wrong row first, then a swap) and clicked; the patte tapped; the Mini's
// wheel carried; the chalk gauge carried onto a plank, a plank tapped, the dial slid; the stamps carried and clicked;
// the fiche's cards carried and clicked onto the rungs, a plank and a length tapped; the run cut by a click; on the
// benches, a wheel pulled, a wheel carried across the bolt, a number typed.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/soapbox-race.mjs <outDir>   [KS_FROM=<place>] [KS_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'reciproque-de-thales';
const CHAPTER = 'espace_geometrie';
const w = createWalk('soapbox-race');

await w.run(async () => {
  const { page } = await w.student({ uid: 9640, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__ksLong) return;
      window.__ksLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__ksLong.seen += 1;
        if (lines > 4) window.__ksLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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

  const FROM = process.env.KS_FROM ?? '';
  const NOVOICE = Boolean(process.env.KS_NOVOICE);
  const ORDER = ['', 'garage', 'controle', 'depart', 'rush', 'teacher'];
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
          const s = document.querySelector('[data-k2-place]')?.ksState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.ksState?.() ?? null);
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
      return [...document.querySelectorAll('.k2-dock, .ks-q, .k2-q, .k2-copy, .ks-plate')]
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
      const z = document.querySelector('[data-k2-place] [data-ks-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-ks-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'garage') {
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
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    const hookText = await page.locator('[data-k2-card="hook"] svg').first().textContent();
    w.check(
      ['44', '64', '66', '96'].every((n) => hookText.includes(`${n} cm`)),
      'the opening question: La Comète’s four lengths (44, 64, 66, 96 cm) are drawn',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-impossible');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('garage');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── the places' geometry (soapboxRace/places/*.js), in the scene's viewBox ──
  const est = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  /** The centre of a piece of the scene (data-ks-piece), on the screen. */
  const at = async (id) => {
    const b = await page.locator(`[data-k2-place] [data-ks-piece="${id}"]`).first().boundingBox({ timeout: 30000 });
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  const boxCentre = async (sel) => {
    const b = await page.locator(sel).first().boundingBox({ timeout: 30000 });
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  /** A piece of the scene carried with the real mouse onto a point of the viewBox. */
  const carryTo = async (id, to) => mouseDrag(await at(id), await pt(...to));
  const clickPiece = async (id) => page.mouse.click(...(await at(id)));
  /** The point at signed distance t (cm) of a plank, for a view V { ox, oy, k } (the plank's rear end gives its way). */
  const plankAt = async (plank, t, V) =>
    pt(
      ...(await page.evaluate(
        ([plank, t, V]) => {
          const l = document.querySelector(`[data-k2-place] [data-ks-plank="${plank}"]`);
          const dx = Number(l.getAttribute('x2')) - V.ox;
          const dy = Number(l.getAttribute('y2')) - V.oy;
          const n = Math.hypot(dx, dy);
          return [V.ox + (dx / n) * t * V.k, V.oy + (dy / n) * t * V.k];
        },
        [plank, t, V],
      )),
    );

  // ── « Le garage »: Ilan's wheel, the seat bar, the order said, predicted, written; the patte; Tiago's Mini ──
  if (from('garage')) {
    const TEAM_V = { ox: 400, oy: 360, k: 3.2 };
    const BIG_V = { ox: 400, oy: 370, k: 6.4 };
    await until(() => window.__k2.scene() === 'garage', null, 60000);
    await placeState((s) => s.live === 'N', null, 120000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-garage');
    await noCover('garage');
    await dark('garage');
    await zeroSize('garage');
    // pushed as Ilan clamped it (60 cm, the REAR half): the cart turns; his wheel stays where it is
    await btn('ga-push');
    await placeState((s) => s.rolled, null, 20000);
    await wrongNotFollowedByRight('garage, Ilan', '60 cm devant');
    await w.shot(page, '12-garage-ilan-turns');
    await placeState((s) => s.live === 'N' && !s.rolled && s.tN === 60, null, 30000);
    // his wheel carried across the bolt with the real mouse, to 60 cm on the front half
    await mouseDrag(await at('wheel-N'), await plankAt('blue', -60, TEAM_V));
    await placeState((s) => s.tN === -60);
    await btn('ga-push');
    await placeState((s) => s.chips.red === 'M, O, B' && s.chips.blue === 'N, O, C', null, 30000);
    w.check(true, 'garage: the wheel carried across the bolt — the cart rolls straight, the order written by it');
    await w.shot(page, '13-garage-ilan-straight');
    // the seat bar: its blue end carried to a wrong hole (30 cm), then to 42 cm
    await placeState((s) => s.live === 'seat', null, 90000);
    await mouseDrag(await at('seat'), await plankAt('blue', 30, TEAM_V));
    await placeState((s) => s.seat?.[1] === 30);
    await said(/30/, 'garage: a seat bar on a wrong hole is told by HIS hole');
    await wrongNotFollowedByRight('garage, the seat', '42');
    await w.shot(page, '14-garage-seat-wrong');
    await mouseDrag(await at('seat'), await plankAt('blue', 42, TEAM_V));
    await placeState((s) => s.seat?.[1] === 42 && s.live === null);
    await w.shot(page, '15-garage-seat');
    await reason('ga-dire1', true);
    await reason('ga-dire2');
    // PRÉVOIR: the first cart announced wrong on purpose (it rolls straight), a NEW cart is dealt
    await est('ga-est-0-non');
    await btn('ga-build-0');
    await placeState((s) => s.view === 'predict' && s.rolled, null, 30000);
    await w.shot(page, '16-garage-predict-miss');
    await est('ga-est-1-non');
    await btn('ga-build-1');
    await reason('ga-why');
    // VARIER: the order of another team's planks, its letters carried — a wrong row first, then a swap
    await placeState((s) => s.view === 'reverse' && s.row, null, 90000);
    await page.waitForSelector('[data-k2-place] [data-ks-piece="letter-M"]', { timeout: 30000 });
    const SEATS = [
      [300, 650],
      [400, 650],
      [500, 650],
    ];
    for (const [i, l] of ['M', 'O', 'B'].entries()) await carryTo(`letter-${l}`, SEATS[i]);
    await said(/n’est pas à sa place/, 'garage: a wrong row is told by HIS letter');
    await w.shot(page, '17-garage-row-wrong');
    await carryTo('letter-O', SEATS[0]);
    await placeState((s) => s.row && s.row.every(([l]) => /[NOC]/.test(l)), null, 30000);
    // the blue plank's letters clicked in order: each goes to the first free seat
    for (const l of ['N', 'O', 'C']) await clickPiece(`letter-${l}`);
    await reason('ga-same');
    // the patte: pushed, it turns; the offset bracket tapped
    await placeState((s) => s.view === 'patte', null, 90000);
    await btn('ga-push');
    await page.waitForSelector('[data-k2-place] circle[data-ks-patte]', { timeout: 30000 });
    await w.shot(page, '18-garage-patte');
    await page.mouse.click(...(await boxCentre('[data-k2-place] circle[data-ks-patte]')));
    await placeState((s) => s.bracket);
    // Tiago's Mini: its reason, then its wheel M carried across the bolt
    await reason('ga-mini', true);
    await placeState((s) => s.view === 'mini' && s.live === 'M', null, 60000);
    const tM = (await page.evaluate(() => document.querySelector('[data-k2-place]').ksState())).tM;
    await mouseDrag(await at('wheel-M'), await plankAt('red', -tM, BIG_V));
    await placeState((s, a) => Math.abs(s.tM + a) < 1e-6, tM);
    await btn('ga-push');
    await w.shot(page, '19-garage-mini');
    await copy('garage', '19c-garage-copy');
    if (!NOVOICE) await noCut('garage');
  }

  // ── « Le contrôle »: the chalk gauge, the stamps, the quotients; predicted; the Grillon, the Tortue, Tiago ──
  if (from('controle')) {
    const V = { ox: 320, oy: 250, k: 3.6 };
    const SHEET = [640 + 145, 70 + 80];
    if (FROM !== 'controle') await ride('controle');
    await until(() => window.__k2.scene() === 'controle', null, 60000);
    await placeState((s) => s.gaugeLive, null, 120000);
    await page.waitForTimeout(300);
    await w.shot(page, '21-controle');
    await noCover('controle');
    await dark('controle');
    await zeroSize('controle');
    // the gauge carried with the mouse onto the red plank's rear half; 5 parts typed (between two marks), then 11
    await mouseDrag(await at('gauge'), await plankAt('red', 33, V));
    await placeState((s) => s.gauge?.plank === 'red');
    await page.fill('[data-k2-input="co-parts"]', '5');
    await page.press('[data-k2-input="co-parts"]', 'Enter');
    await placeState((s) => s.gauge.n === 5);
    await said(/entre deux traits/, 'controle: 5 parts are told by where HIS wheel falls');
    await page.fill('[data-k2-input="co-parts"]', '11');
    await page.press('[data-k2-input="co-parts"]', 'Enter');
    await placeState((s) => s.gauge.n === 11);
    // the blue plank tapped: the gauge moves there
    await page.mouse.click(...(await plankAt('blue', 38.5, V)));
    await placeState((s) => s.stampsLive, null, 30000);
    await w.shot(page, '22-controle-banane');
    // the stamp « À RÉGLER » carried on the sheet (wrong: the Banane rolls straight), then « BON » clicked
    await carryTo('stamp-regler', SHEET);
    await placeState((s) => s.stamp === 'regler');
    await btn('co-release');
    await page.waitForFunction(
      () => /à régler/.test(document.querySelector('[data-k2-say-text]')?.textContent ?? ''),
      null,
      { timeout: 30000 },
    );
    await w.shot(page, '23-controle-stamp-wrong');
    await placeState((s) => s.stampsLive, null, 30000);
    await clickPiece('stamp-bon');
    await placeState((s) => s.stamp === 'bon');
    await btn('co-release');
    // the Requin: the dial slid with the mouse to 12 parts; no n puts its blue wheel on a mark
    await placeState((s) => s.name === 'le Requin' && s.gaugeLive, null, 60000);
    await clickPiece('gauge');
    await placeState((s) => s.gauge);
    const knob = await boxCentre('[data-k2-place] [data-ks-handle="dial"]');
    await mouseDrag(knob, await pt(930, 470));
    await placeState((s) => s.gauge.n === 12);
    w.check(true, 'controle: the dial slid with the mouse to 12 parts');
    await w.shot(page, '24-controle-requin');
    await btn('co-enough');
    await placeState((s) => s.stampsLive, null, 30000);
    await clickPiece('stamp-regler');
    await btn('co-release');
    // the quotients: the Fusée's first typed reversed (65 ÷ 53,3), then right
    await wrongThenRight('co-q-la Fusée-1', '1,22', '0,82', 'controle, the Fusée', '0,82');
    await answer('co-q-la Fusée-2', '0,82');
    await placeState((s) => s.stampsLive, null, 30000);
    await clickPiece('stamp-bon');
    await btn('co-release');
    await answer('co-q-le Hérisson-1', '0,58');
    await answer('co-q-le Hérisson-2', '0,5697');
    await placeState((s) => s.stampsLive, null, 30000);
    await clickPiece('stamp-regler');
    await btn('co-release');
    await w.shot(page, '25-controle-herisson');
    await reason('co-dire1', true);
    await reason('co-dire2');
    // PRÉVOIR: the first cart announced wrong on purpose, two quotients, released; a NEW cart
    await est('co-est-0-non');
    await answer('co-pq-0-1', '0,94');
    await answer('co-pq-0-2', '0,94');
    await est('co-est-1-non');
    await answer('co-pq-1-1', '0,9');
    await answer('co-pq-1-2', '0,875');
    await reason('co-why');
    // VARIER: the Grillon's loose wheel — the reversed ratio first (HIS cart released), then 79,8
    await wrongThenRight('co-grillon', '26,75', '79,8', 'controle, the Grillon', '79,8');
    await w.shot(page, '26-controle-grillon');
    // the Tortue's rounded quotients: the reason, then the two cross products (one wrong first)
    await reason('co-tortue', true);
    await wrongThenRight('co-cross-1', '3760', '3760,4', 'controle, the Tortue', '3760,4');
    await answer('co-cross-2', '3787');
    await w.shot(page, '27-controle-tortue');
    await reason('co-tiago', true);
    await copy('controle', '28-controle-copy');
    if (!NOVOICE) await noCut('controle');
  }

  // ── « La ligne de départ »: the proof ladder; the Hérisson refused; the run; predicted; the reverse; Tiago ──
  if (from('depart')) {
    const V = { ox: 235, oy: 330, k: 2.2 };
    const RUNGS = [
      [720, 132],
      [720, 184],
      [720, 236],
      [720, 318],
      [720, 400],
    ];
    const rungs = async () => (await page.evaluate(() => document.querySelector('[data-k2-place]').ksState())).rungs;
    if (FROM !== 'depart') await ride('depart');
    await until(() => window.__k2.scene() === 'depart', null, 60000);
    await page.waitForSelector('[data-k2-btn="de-stamp"]', { timeout: 120000 });
    await page.waitForTimeout(300);
    await w.shot(page, '31-depart');
    await noCover('depart');
    await dark('depart');
    await zeroSize('depart');
    // the two planks tapped: the order card; each plank's length tapped: its ratio typed
    await page.mouse.click(...(await plankAt('red', 30, V)));
    await page.mouse.click(...(await plankAt('blue', 30, V)));
    await placeState((s) => s.cards.includes('ordre'));
    await page.mouse.click(...(await boxCentre('[data-k2-place] [data-ks-len="red"]')));
    await wrongThenRight('de-ratio-red', '1,6', '0,625', 'depart, a ratio', '0,625');
    await page.waitForSelector('[data-k2-btn="de-stamp"]', { timeout: 30000 });
    await page.mouse.click(...(await boxCentre('[data-k2-place] [data-ks-len="blue"]')));
    await answer('de-ratio-blue', '0,625');
    await placeState((s) => s.cards.includes('rR') && s.cards.includes('rB'));
    // the order card carried with the mouse onto the first rung; the others clicked; the theorem cited backwards first
    await carryTo('card-ordre', RUNGS[0]);
    await placeState((s) => s.rungs[0] === 'ordre');
    for (const id of ['rR', 'rB', 'thales', 'par']) await clickPiece(`card-${id}`);
    await placeState((s) => s.rungs[3] === 'thales' && s.rungs[4] === 'par');
    await btn('de-stamp');
    await said(/part de deux droites parallèles/, 'depart: the theorem cited backwards is told');
    await wrongNotFollowedByRight('depart, the property', 'réciproque');
    await w.shot(page, '32-depart-sens');
    await clickPiece('card-thales');
    await clickPiece('card-reci');
    await placeState((s) => s.rungs[3] === 'reci');
    w.check(
      JSON.stringify((await rungs()).slice(0, 3)) === JSON.stringify(['ordre', 'rR', 'rB']),
      'depart: the three data cards stay on their rungs',
    );
    await btn('de-stamp');
    await placeState((s) => s.stamp === 'CONTRÔLÉ', null, 30000);
    await w.shot(page, '33-depart-stamped');
    await page.waitForSelector('[data-k2-btn="understood"]', { timeout: 90000 });
    await page.waitForTimeout(700);
    await w.shot(page, '34-depart-window');
    await btn('understood');
    // the Hérisson: the converse cited first (refused), then the contraposée — REFUSÉ
    await placeState((s) => s.cards.includes('contra'), null, 60000);
    await page.waitForSelector('[data-k2-btn="de-stamp"]', { timeout: 60000 });
    await clickPiece('card-reci');
    await clickPiece('card-nonpar');
    await btn('de-stamp');
    await said(/rapports égaux/, 'depart: the converse on unequal ratios is told');
    await clickPiece('card-reci');
    await clickPiece('card-contra');
    await placeState((s) => s.rungs[3] === 'contra' && s.rungs[4] === 'nonpar');
    await btn('de-stamp');
    await placeState((s) => s.stamp === 'REFUSÉ', null, 30000);
    await w.shot(page, '35-depart-herisson');
    // the run down the côte, cut by a click
    await placeState((s) => s.view === 'run', null, 60000);
    await page.waitForTimeout(900);
    await w.shot(page, '36-depart-run');
    await page.mouse.click(...(await pt(240, 300)));
    await placeState((s) => s.run === 650, null, 10000);
    await reason('de-dire1', true);
    await reason('de-dire2');
    // PRÉVOIR: three fiches with one rung hidden
    await reason('de-hidden-fusee', true);
    await reason('de-hidden-banane');
    await reason('de-hidden-mini');
    // VARIER: the Requin's data first (a trap cart), then the Banane's
    await placeState((s) => s.cards.includes('bO') && s.cards.includes('rO'), null, 90000);
    await page.waitForSelector('[data-k2-btn="de-stamp"]', { timeout: 60000 });
    for (const id of ['rO', 'rR', 'rB']) await clickPiece(`card-${id}`);
    await btn('de-stamp');
    await page.waitForFunction(
      () => /Requin ne sont pas égaux/.test(document.querySelector('[data-k2-say-text]')?.textContent ?? ''),
      null,
      { timeout: 30000 },
    );
    await w.shot(page, '37-depart-reverse-requin');
    await page.waitForSelector('[data-k2-btn="de-stamp"]:not([disabled])', { timeout: 30000 });
    for (const id of ['rO', 'rR', 'rB', 'bO', 'bR', 'bB']) await clickPiece(`card-${id}`);
    await placeState((s) => s.rungs.slice(0, 3).every((r) => r?.[0] === 'b'));
    await btn('de-stamp');
    await placeState((s) => s.stamp === 'CONTRÔLÉ', null, 30000);
    // Tiago's fiche without the order: stamped, his cart turns; then the theorem cited backwards
    await btn('de-stamp');
    await reason('de-tiago', true);
    await w.shot(page, '38-depart-tiago');
    await copy('depart', '39-depart-copy', 0);
    if (!NOVOICE) await noCut('depart');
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
        /0,6875/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (0,6875 and 0,6875)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'garage' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own cart moved by hand, pressed and typed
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
    /** A bench wheel carried with the mouse through the bolt to the same distance on the other side. */
    const across = (id) => async () => {
      const m = await boxCentre(`[data-kb-scene] [data-drag="${id}"]`);
      const o = await boxCentre('[data-kb-scene] [data-ks-bolt]');
      await mouseDrag(m, [2 * o[0] - m[0], 2 * o[1] - m[1]]);
    };
    const BENCHES = [
      [
        'chassis',
        [
          ['the blue front wheel carried across the bolt', across('N')],
          ['the wheel set at −50 cm, typed', type('data-ks-lab-n', '-50')],
          ['the wheel set at −60 cm, typed', type('data-ks-lab-n', '-60')],
        ],
      ],
      [
        'piste',
        [
          ['the blue front wheel pulled', () => pull('[data-kb-scene] [data-drag="N"]', -20, 0)],
          ['the gauge’s parts pressed', press('n:-1')],
          ['47,25 cm typed', type('data-ks-lab-on', '47,25')],
        ],
      ],
      [
        'fiche',
        [
          ['the red front wheel carried across the bolt', across('M')],
          ['30 cm typed', type('data-ks-lab-fom', '30')],
          ['39,6 cm typed', type('data-ks-lab-fom', '39,6')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-ks-lab="${kind}"] [data-kb-scene] [data-drag], [data-ks-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(1200);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-ks-lab] [data-kb-formula] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'garage') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__ksLong && { seen: window.__ksLong.seen, long: [...window.__ksLong.long] },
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
    for (const id of ['garage', 'controle', 'depart']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'garage') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-ks-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('garage');
    await tp.waitForTimeout(250);
    await stop('depart');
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
      heard.length > 0 && !heard.some((x) => /garage|Ilan|Boulonnée est posée/i.test(x)),
      `a place left by the map says nothing more (${heard.length} sentences heard in the next one)`,
    );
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
