// THE WALK OF « La base nautique » (`sailing-base`, lesson `calculer-un-angle`): played on a running vite of this tree,
// the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under
// 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice
// is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a student
// (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are
// kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: the kite turned about its stake (dragged, then clicked); a measure's tag carried into the
// calculator (others clicked); a direct key, a wrong arc key, « Erreur », the right key; the RAD mode; a « ? » tag
// refused on the harbour's fraction, a wrong name posed (the ghost told), the morning's sine replayed at the wall; the
// set square slid up the meridian (too low first), the dividers opened to a buoy, the compass needle dragged.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/sailing-base.mjs <outDir>   [BN_FROM=<place>] [BN_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'calculer-un-angle';
const CHAPTER = 'espace_geometrie';
const w = createWalk('sailing-base');

await w.run(async () => {
  const { page } = await w.student({ uid: 9620, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__bnLong) return;
      window.__bnLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__bnLong.seen += 1;
        if (lines > 4) window.__bnLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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

  const FROM = process.env.BN_FROM ?? '';
  const NOVOICE = Boolean(process.env.BN_NOVOICE);
  const ORDER = ['', 'cerfvolant', 'passerelle', 'cap', 'rush', 'teacher'];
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
          const s = document.querySelector('[data-k2-place]')?.bnState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.bnState?.() ?? null);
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
      return [...document.querySelectorAll('.k2-dock, .bn-q, .k2-q, .k2-copy')]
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
      const z = document.querySelector('[data-k2-place] [data-bn-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-bn-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'cerfvolant') {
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
      /passerelle : 6 m/.test(hookText) && /2,5 m/.test(hookText),
      'the opening question: the gangway is drawn with its 6 m and the drop of 2,5 m',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-38');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    // « Cosinus, sinus et tangente » is a built lesson: a door to it; « Arrondir » has none: its name only
    const revise = await page.evaluate(() => ({
      doors: [...document.querySelectorAll('[data-k2-revise]')].map((n) => n.getAttribute('data-k2-revise')),
      names: [...document.querySelectorAll('[data-k2-revise-name]')].map((n) => n.getAttribute('data-k2-revise-name')),
    }));
    w.check(
      revise.doors.length + revise.names.length >= 1 &&
        revise.doors.every((t) => t === 'trigo') &&
        revise.names.every((t) => t === 'arrondi'),
      `check-up: a topic with a built lesson is a door, one without is named, never a dead button (${JSON.stringify(revise)})`,
    );
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('cerfvolant');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── the places' geometry (sailingBase/field.js), in the scene's viewBox ──
  const R = Math.PI / 180;
  const kiteAt = (a) => [160 + 480 * Math.cos(a * R), 640 - 480 * Math.sin(a * R)];
  const KEY = { sin: [0, 0], cos: [1, 0], tan: [2, 0], asin: [0, 1], acos: [1, 1], atan: [2, 1], mode: [0, 2] };
  const key = (k) => [724 + KEY[k][0] * 68 + 30, 544 + KEY[k][1] * 52 + 23];
  const SLOT = { num: [822, 477], den: [822, 519] };
  const KTAG = { L: [330, 110], h: [450, 110], d: [570, 110] };
  const PTAG = { QP: [300, 640], QH: [440, 640], HP: [580, 640] };
  const frac = (at) => ({
    name: (n) => [at[0] + 10 + ['cos', 'sin', 'tan'].indexOf(n) * 82 + 38, at[1] + 28],
    num: [at[0] + 192, at[1] + 75],
    den: [at[0] + 192, at[1] + 129],
  });
  const PF = frac([660, 64]);
  const CF = frac([478, 214]);
  const CTAG = { OH: [596, 110], HB: [694, 110], OB: [596, 172] };
  const cx = (e) => 10 + 52 * e;
  const cy = (n) => 690 - 52 * n;
  const SQ = (n) => [40, cy(n)];
  const loupeX = (v) => 752 + 10 + ((v - 30) / 2) * 176;
  /** A prediction missed on purpose (the right one not shown on Zéro's card), then the next case dealt answered. */
  const wrongThenRightPredict = async (id, wrong, hide, id2, right, where) => {
    await answer(id, wrong);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight(where, hide);
    if (id2) await answer(id2, right);
  };
  const est = async (id) => {
    const b = page.locator(`[data-k2-btn^="${id}-"]`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  /** A fraction built: a name tapped (if any), the tags clicked in order (the first empty slot each). */
  const build = async (F, name, tags, T) => {
    if (name) await clickAt(F.name(name));
    for (const t of tags) await clickAt(T[t]);
  };

  // ── « Le cerf-volant »: the kite turned about its stake, the club's calculator ──
  if (from('cerfvolant')) {
    await until(() => window.__k2.scene() === 'cerfvolant', null, 60000);
    await placeState((s) => s.live, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-kite');
    await noCover('kite');
    await dark('kite');
    await zeroSize('kite');
    // Lou's kite turned with the mouse to 20°: the altimeter reads 8,2 m, told by HIS angle
    await drag(kiteAt(12), kiteAt(20));
    await placeState((s) => s.a === 20);
    await said(/8,2 m/, 'kite: HIS angle told by what the altimeter reads');
    await wrongNotFollowedByRight('kite, 20°', '30°');
    await w.shot(page, '12-kite-wrong');
    await drag(kiteAt(20), kiteAt(30));
    await placeState((s) => !s.live && s.a === 30);
    // Yanis's: clicked at 30°; Lou's 45° then 60°
    await placeState((s) => s.live && s.kite.L === 30, null, 60000);
    await clickAt(kiteAt(30));
    await placeState((s) => s.live && s.kite.L === 24 && s.kite.h === 18, null, 60000);
    await clickAt(kiteAt(45));
    await page.waitForTimeout(600);
    await said(/17,0 m, pas 18 m/, 'kite: at 45°, not proportional');
    await placeState((s) => s.live, null, 60000);
    await clickAt(kiteAt(60));
    await w.shot(page, '13-kite-60');
    // the three kites: the tags carried into the calculator
    await placeState((s) => s.frac && s.kite.L === 20 && s.kite.h === 7, null, 90000);
    await drag(KTAG.h, SLOT.num);
    await placeState((s) => s.num === 'h');
    w.check(true, 'kite: a tag carried by the hand into the calculator');
    await clickAt(KTAG.L);
    await placeState((s) => s.den === 'L' && s.keys.length > 0);
    await clickAt(key('sin'));
    await said(/quotient, pas un angle/, 'kite: a direct key on a quotient is told');
    await clickAt(key('acos'));
    await page.waitForTimeout(1200);
    await said(/18,7 m, pas 7 m/, 'kite: the wrong arc key flies the kite where HIS angle puts it');
    await w.shot(page, '14-kite-acos');
    await clickAt(key('asin'));
    await placeState((s) => s.kite.L === 25 && s.frac, null, 60000);
    // the second: the quotient reversed first — « Erreur »
    await clickAt(KTAG.L);
    await clickAt(KTAG.d);
    await placeState((s) => s.keys.length > 0);
    await clickAt(key('acos'));
    await said(/Erreur/, 'kite: a reversed quotient gives « Erreur »');
    await w.shot(page, '15-kite-erreur');
    await drag(KTAG.d, SLOT.num);
    await clickAt(KTAG.L);
    await placeState((s) => s.num === 'd' && s.den === 'L' && s.keys.length > 0);
    await clickAt(key('acos'));
    await placeState((s) => s.kite.L === null && s.frac, null, 60000);
    await build(null, null, ['h', 'd'], KTAG);
    await placeState((s) => s.keys.length > 0);
    await clickAt(key('atan'));
    await reason('cv-dire1', true);
    await reason('cv-dire2');
    // PRÉVOIR: a wrong angle (a new kite dealt), then a right one
    await wrongThenRightPredict('cv-pred-0', 45, '41°', 'cv-pred-1', 54, 'kite, prediction');
    await reason('cv-why');
    await reason('cv-double');
    await placeState((s) => s.mode === 'rad' && s.keys.includes('mode'), null, 60000);
    await w.shot(page, '16-kite-rad');
    await clickAt(key('asin'));
    await said(/Toujours 0,357571/, 'kite: the RAD calculator — another key changes nothing');
    await clickAt(key('mode'));
    await placeState((s) => s.mode === 'deg');
    await reason('cv-tom', true);
    await placeState((s) => s.frac, null, 60000);
    await drag(KTAG.h, SLOT.num);
    await clickAt(KTAG.L);
    await copy('kite', '19-kite-copy');
  }

  // ── « La passerelle du port »: the fraction posed as a ghost gangway ──
  if (from('passerelle')) {
    if (FROM !== 'passerelle') await ride('passerelle');
    await until(() => window.__k2.scene() === 'passerelle', null, 60000);
    await placeState((s) => s.live && s.names, null, 90000);
    await w.shot(page, '21-port');
    await noCover('port');
    await dark('port');
    await zeroSize('port');
    // a « ? » tag refused; a wrong name posed: the ghost says where it ends
    await drag(PTAG.HP, PF.num);
    await said(/personne ne la connaît/, 'port: a length nobody knows never stays');
    await build(PF, 'cos', ['QH', 'QP'], PTAG);
    await placeState((s) => s.num === 'QH' && s.den === 'QP' && s.name === 'cos');
    await btn('pa-pose');
    await placeState((s) => s.ghost && !s.ghost.lands);
    await said(/monterait/, 'port: HIS ghost gangway is told where it ends');
    await wrongNotFollowedByRight('port, cos', '17,5');
    await w.shot(page, '22-port-ghost');
    await clickAt(PF.name('sin'));
    await btn('pa-pose');
    await placeState((s) => s.known.includes('HP') && s.known.includes('QP') && s.live, null, 60000);
    await build(PF, 'cos', ['HP', 'QP'], PTAG);
    await btn('pa-pose');
    await placeState((s) => s.known.includes('QH') && s.known.includes('HP') && s.live, null, 60000);
    await clickAt(PF.name('tan'));
    await drag(PTAG.QH, PF.num);
    await clickAt(PTAG.HP);
    await btn('pa-pose');
    // the wall: his morning fraction replayed at Q
    await btn('pa-relay');
    await said(/6,7 m sous le quai/, 'port: the morning sine posed at Q hangs under the quay');
    await w.shot(page, '23-port-relay');
    await placeState((s) => s.asked === 'Q' && s.live && s.name === null, null, 60000);
    await build(PF, 'cos', ['QH', 'QP'], PTAG);
    await btn('pa-pose');
    await placeState(
      (s) => s.asked === 'Q' && s.live && s.known.includes('HP') && s.known.length === 2 && s.known.includes('QP'),
      null,
      60000,
    );
    await build(PF, 'sin', ['HP', 'QP'], PTAG);
    await btn('pa-pose');
    await placeState((s) => s.asked === 'Q' && s.live && !s.known.includes('QP'), null, 60000);
    await build(PF, 'tan', ['HP', 'QH'], PTAG);
    await btn('pa-pose');
    await w.shot(page, '24-port-wall');
    await reason('pa-dire1', true);
    await reason('pa-dire2');
    await reason('pa-line-0', true);
    await wrongThenRightPredict('pa-pred-0', 30, '32°', null, null, 'port, prediction');
    await reason('pa-line-1');
    await answer('pa-pred-1', 22);
    await wrongThenRight('pa-other-1', 70, 68, 'port, the other angle');
    await wrongThenRight('pa-reverse', 64, '63,6', 'port, the reverse');
    await placeState((s) => s.known.length === 3 && s.live, null, 60000);
    await build(PF, 'sin', ['QH', 'QP'], PTAG);
    await btn('pa-pose');
    await reason('pa-tom', true);
    await placeState((s) => s.names, null, 60000);
    await clickAt(PF.name('cos'));
    await copy('port', '29-port-copy');
  }

  // ── « Le cap »: the set square on the chart, the heading sailed ──
  if (from('cap')) {
    if (FROM !== 'cap') await ride('cap');
    await until(() => window.__k2.scene() === 'cap', null, 60000);
    await placeState((s) => s.sqLive, null, 90000);
    await w.shot(page, '31-cap');
    await noCover('cap');
    await dark('cap');
    // the set square slid with the mouse: too low first, told by HIS height
    await drag(SQ(0), SQ(5));
    await said(/5 km au nord/, 'cap: the set square off the buoy is told by HIS height');
    await drag(SQ(5), SQ(7));
    await placeState((s) => s.tri && s.live, null, 30000);
    await w.shot(page, '32-cap-triangle');
    await build(CF, 'tan', ['OH', 'HB'], CTAG);
    await btn('cap-calc');
    await said(/loin de la bouée/, 'cap: a wrong fraction sails away from the buoy');
    await drag(CTAG.HB, CF.num);
    await clickAt(CTAG.OH);
    await btn('cap-calc');
    await answer('cap-yellow', '23,2');
    await said(/nombre entier/, 'cap: the compass takes whole degrees');
    await wrongThenRight('cap-yellow', 24, 23, 'cap, the compass', '23°');
    await w.shot(page, '33-cap-yellow');
    await placeState((s) => s.sqLive && s.buoy?.[1] === 11, null, 60000);
    await clickAt(SQ(11));
    await placeState((s) => s.live, null, 30000);
    await build(CF, 'tan', ['HB', 'OH'], CTAG);
    await btn('cap-calc');
    await answer('cap-far', 24);
    await said(/dixième/, 'cap: the autopilot waits for the tenth');
    await answer('cap-far', '24,5');
    await said(/repère le plus proche/, 'cap: 24,5 is not the nearest mark — the loupe');
    await w.shot(page, '34-cap-loupe');
    await answer('cap-far', '24,4');
    // the dividers: from O to the blue buoy, then the green
    await placeState((s) => s.divLive, null, 60000);
    await drag([cx(1), cy(1)], [cx(4.1), cy(9)]);
    await placeState((s) => s.sqLive, null, 30000);
    w.check(true, 'cap: the dividers opened by the hand to the buoy');
    await drag(SQ(0), SQ(9.1));
    await placeState((s) => s.live, null, 30000);
    await build(CF, 'sin', ['HB', 'OB'], CTAG);
    await btn('cap-calc');
    await answer('cap-div-0', '24,8');
    await placeState((s) => s.divLive, null, 60000);
    await clickAt([cx(5.5), cy(9.5)]);
    await placeState((s) => s.sqLive, null, 30000);
    await clickAt(SQ(9.5));
    await placeState((s) => s.live, null, 30000);
    await build(CF, 'cos', ['OH', 'OB'], CTAG);
    await btn('cap-calc');
    await answer('cap-div-1', '30,3');
    await reason('cap-dire1', true);
    await reason('cap-dire2');
    await est('cap-est-0');
    await placeState((s) => s.sqLive, null, 30000);
    await clickAt(SQ(6));
    await wrongThenRightPredict('cap-pred-0', 45, '49', null, null, 'cap, prediction');
    await est('cap-est-1');
    await placeState((s) => s.sqLive, null, 30000);
    await clickAt(SQ(7));
    await answer('cap-pred-1', 16);
    await reason('cap-early', true);
    await reason('cap-cut');
    await wrongThenRight('cap-cut-fix', 38, 39, 'cap, Tom cuts');
    await placeState((s) => s.loupeLive, null, 60000);
    await mouseDrag(await pt(loupeX(31), 600), await pt(loupeX(30.7), 600));
    await said(/30,7/, 'cap: the needle dragged, HIS value told');
    await mouseDrag(await pt(loupeX(30.7), 600), await pt(loupeX(30.5), 600));
    await placeState((s) => s.needle === 30.5 && !s.loupeLive);
    // the needle answers again once the second question is asked
    await placeState((s) => s.loupeLive, null, 60000);
    await mouseDrag(await pt(loupeX(30.5), 600), await pt(loupeX(31.5), 600));
    await w.shot(page, '38-cap-reverse');
    await copy('cap', '39-cap-copy');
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
        /25/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (about 25°)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'cerfvolant' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own objects — the kite and the calculator's keys, the pontoon and the sides
    // of the gangway, the compass needle — moved by hand, pressed and typed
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
        'kite',
        [
          ['the kite pulled about its stake', () => pull('[data-drag="kite"]', -40, -40)],
          ['typing 0,9', type('data-bn-lab-x', '0,9')],
          ['the key sin⁻¹ pressed', press('key:asin')],
        ],
      ],
      [
        'gangway',
        [
          ['the pontoon pulled down', () => pull('[data-drag="deck"]', 0, 30)],
          ['the corner Q pressed', press('corner:Q')],
          ['two sides tapped', press('side:HP', 'side:QH')],
        ],
      ],
      [
        'compass',
        [
          ['the needle pulled', () => pull('[data-drag="needle"]', 40, 0)],
          ['to the tenth', press('per:0.1')],
          ['typing 24,52', type('data-bn-lab-v', '24,52')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page
        .waitForSelector(
          // the grip (every bench has one): a vertical side's <g> has a box 0 px wide, never « visible »
          `[data-bn-lab="${kind}"] [data-kb-scene] [data-drag]`,
          { timeout: 15000 },
        )
        .catch(async (e) => {
          await w.shot(page, `63-fiche-lab-${kind}-missing`);
          throw e;
        });
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-bn-lab] [data-kb-formula] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'cerfvolant')
      w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__bnLong && { seen: window.__bnLong.seen, long: [...window.__bnLong.long] },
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
    const { page: tp } = await w.teacher({ uid: 9621, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['cerfvolant', 'passerelle', 'cap']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'cerfvolant') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-bn-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('cerfvolant');
    await tp.waitForTimeout(250);
    await stop('cap');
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
      heard.length > 0 && !heard.some((x) => /cerf-volant|plage|Lou/i.test(x)),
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
