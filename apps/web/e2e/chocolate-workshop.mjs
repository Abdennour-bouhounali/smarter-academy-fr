// THE WALK OF « La chocolaterie » (`chocolate-workshop`, lesson `volume-boule-et-assemblages`): played on a running vite
// of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no
// text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no
// control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop)
// and as a student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the
// ride (pure play) are kit2d's; the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: the cone's mould carried over the cylinder, the dome clicked, Malo's dome laid on the
// other, the ball poured; the tempering tube's clip slid (a wrong graduation first), the loupe carried onto the tube
// and its inset clicked, a truffle carried and seven clicked; the guitar's wire slid off a joint (the parts rejoin),
// then to the joint, a part carried into the wrong mould then the right one, a part clicked then a mould clicked, the
// pot's hollow lifted out; the moulds laid on the parts before the cut; the dragée's halves; the beaker into the
// cylinder's mould; the cone stacked on the tower, the cone cutter and the dome cutters, the tower's top slid.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/chocolate-workshop.mjs <outDir>   [CW_FROM=<place>] [CW_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'volume-boule-et-assemblages';
const CHAPTER = 'grandeurs_mesures';
const w = createWalk('chocolate-workshop');

await w.run(async () => {
  const { page } = await w.student({ uid: 9700, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__cwLong) return;
      window.__cwLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__cwLong.seen += 1;
        if (lines > 4) window.__cwLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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

  const FROM = process.env.CW_FROM ?? '';
  const NOVOICE = Boolean(process.env.CW_NOVOICE);
  const ORDER = ['', 'moules', 'temperage', 'guitare', 'vitrine', 'rush', 'teacher'];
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
          const s = document.querySelector('[data-k2-place]')?.cwState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.cwState?.() ?? null);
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
      return [...document.querySelectorAll('.k2-dock, .cw-q, .k2-q, .k2-copy, .cw-formula')]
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
      const z = document.querySelector('[data-k2-place] [data-cw-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-cw-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'moules') {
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
      /9 cm/.test(hookText) && /3 cm/.test(hookText) && /truffe/.test(hookText),
      'the opening question: the big ball of 9 cm and a truffle of 3 cm are drawn with their diameters',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-neuf');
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
    await ride('moules');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── the places' geometry (chocolateWorkshop/field.js), in the scene's viewBox ──
  const MO = { cone: [270, 516], dome: [460, 516], dome2: [270, 516], ball: [460, 472], cylA: [660, 442] };
  const tubeY = (v) => 640 - 2.7 * v;
  const CLIP_X = 540;
  const TRUFFLE = [110, 576];
  const wireY = (c) => 640 - 30 * c;
  const cell = (kind) => {
    const i = ['ball', 'dome', 'cyl', 'cone', 'pave', 'pyr'].indexOf(kind);
    return [560 + (i % 2) * 190 + 90, 112 + Math.floor(i / 2) * 176 + 80];
  };
  const frac = async (id, a, b) => {
    const fa = page.locator(`[data-k2-input="${id}-n"]:not([disabled])`).first();
    await fa.waitFor({ timeout: 90000 });
    await fa.fill(String(a));
    await page.locator(`[data-k2-input="${id}-d"]`).first().fill(String(b));
    await btn(`${id}-ok`);
  };
  const est = async (id) => {
    const b = page.locator(`[data-k2-btn^="${id}-"]`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };

  // ── « Les moules »: the cone and the dome poured into the cylinder, two domes soldered into a ball ──
  if (from('moules')) {
    await until(() => window.__k2.scene() === 'moules', null, 60000);
    await page.waitForSelector('[data-cw-piece="cone"] .is-live, [data-cw-piece="cone"].is-live', {
      timeout: 90000,
    });
    await page.waitForTimeout(300);
    await w.shot(page, '11-moules');
    await noCover('moules');
    await dark('moules');
    await zeroSize('moules');
    // the cone's mould carried with the mouse over the first cylinder: a third
    await drag(MO.cone, MO.cylA);
    await placeState((s) => s.cone === 'empty' && Math.abs(s.a - 1 / 3) < 1e-3, null, 20000);
    w.check(true, 'moules: the cone carried by the hand stops at a third of the cylinder');
    await w.shot(page, '12-moules-cone');
    // the dome clicked: the two fill the cylinder
    await page.waitForSelector('[data-cw-piece="dome"] .is-live, [data-cw-piece="dome"].is-live', { timeout: 30000 });
    await clickAt(MO.dome);
    await placeState((s) => s.dome === 'empty' && s.a > 0.999, null, 20000);
    // the fraction: a half first (told by HIS level), then two thirds
    await frac('mo-frac-2-3', 1, 2);
    await said(/moitié/, 'moules: a half is told by where HIS level would be');
    await wrongNotFollowedByRight('moules, the dome’s fraction', 'deux tiers');
    await w.shot(page, '13-moules-half');
    await frac('mo-frac-2-3', 2, 3);
    // Malo's dome laid on the other by the mouse, the ball clicked into the cylinder
    await placeState((s) => s.live.includes('dome2'), null, 60000);
    await drag(MO.dome2, [460, 428]);
    await placeState((s) => s.ball, null, 20000);
    await w.shot(page, '14-moules-ball');
    await page.waitForSelector('[data-cw-piece="ball"].is-live', { timeout: 30000 });
    await clickAt(MO.ball);
    await placeState((s) => s.a > 0.999 && Math.abs(s.b - 1 / 3) < 1e-3, null, 20000);
    await frac('mo-frac-4-3', 2, 3);
    await said(/déborde/, 'moules: two thirds for the ball is told by the overflow');
    await w.shot(page, '15-moules-ball-poured');
    await frac('mo-frac-4-3', 4, 3);
    await reason('mo-dire1', true);
    await page.waitForSelector('[data-k2-reasons="mo-dire2"]', { timeout: 60000 });
    await w.shot(page, '16-moules-eight');
    await reason('mo-dire2', true);
    // PRÉVOIR: the sphere of 10,5 — 1000 announced, the columns; then a diameter taken for the radius; then right
    await est('mo-est');
    await answer('mo-pred-0', 1000);
    await said(/Tu as annoncé/, 'moules: a prediction missed is told by HIS number');
    await wrongNotFollowedByRight('moules, a prediction', '1543');
    await page.waitForTimeout(900);
    await w.shot(page, '17-moules-prediction');
    await answer('mo-pred-1', 26244);
    await said(/diamètre/, 'moules: a diameter taken for the radius is told');
    await answer('mo-pred-2', '121,5');
    await wrongThenRight('mo-reverse', '1,5', 3, 'moules, the reverse', 'diamètre de 3');
    await page.waitForTimeout(500);
    await w.shot(page, '18-moules-reverse');
    await answer('mo-dome', '4,5');
    await said(/deux dômes/, 'moules: a whole ball for a dome is told');
    await wrongNotFollowedByRight('moules, the dome', '2,25');
    await w.shot(page, '19-moules-dome');
    await answer('mo-dome', '2,25');
    await reason('mo-theo', true);
    await wrongThenRight('mo-theo-fix', 3, '4,5', 'moules, Théo', '4,5');
    await copy('moules', '19b-moules-copy');
    if (!NOVOICE) await noCut('moules');
  }

  // ── « La tempéreuse »: the label exact then rounded, the clip, the loupe, the eight truffles ──
  if (from('temperage')) {
    if (FROM !== 'temperage') await ride('temperage');
    await until(() => window.__k2.scene() === 'temperage', null, 60000);
    await w.shot(page, '20-temperage');
    await noCover('temperage');
    await dark('temperage');
    await zeroSize('temperage');
    await wrongThenRight('te-exact-cone', 72, 24, 'temperage, the cone forgets its third', '24');
    await placeState((s) => Math.abs(s.v - 24 * Math.PI) < 1e-3 && s.clip === 0, null, 30000);
    await page.waitForSelector('[data-k2-input="te-unit"]:not([disabled])', { timeout: 30000 });
    // the clip slid with the mouse: 80 first (told), then 75
    await drag([CLIP_X, tubeY(0)], [CLIP_X, tubeY(80)]);
    await placeState((s) => s.clip === 80);
    await said(/au-dessus/, 'temperage: a clip too high is told by HIS graduation');
    await wrongNotFollowedByRight('temperage, the clip', '75');
    await w.shot(page, '21-temperage-clip-wrong');
    await drag([CLIP_X, tubeY(80)], [CLIP_X, tubeY(75)]);
    await placeState((s) => s.clip === 75);
    // the loupe carried onto the tube, its inset clicked: × 100
    await page.waitForSelector('[data-cw-piece="loupe"].is-live', { timeout: 30000 });
    await drag([600, 660], [460, tubeY(75.4)]);
    await placeState((s) => s.zoom === 10);
    await clickAt([610, tubeY(75.4)]);
    await placeState((s) => s.zoom === 100);
    await w.shot(page, '22-temperage-loupe');
    await answer('te-tenth', '75,4');
    await answer('te-exact-cyl', 50);
    await wrongThenRight('te-tenth-cyl', 157, '157,1', 'temperage, the tenth', '157,1');
    // the eight truffles: one carried by the mouse, seven clicked
    await page.waitForSelector('[data-cw-piece="truffle"].is-live', { timeout: 60000 });
    await w.shot(page, '23-temperage-ines');
    await drag(TRUFFLE, [460, tubeY(10)]);
    await placeState((s) => s.truffles === 7);
    for (let k = 0; k < 7; k += 1) {
      await clickAt(TRUFFLE);
      await page.waitForTimeout(250);
    }
    await placeState((s) => s.truffles === 0 && Math.abs(s.v - 36 * Math.PI) < 1e-3 && s.zoom === 10, null, 20000);
    w.check(true, 'temperage: the eight truffles poured, the level 36π');
    await w.shot(page, '24-temperage-batch');
    await answer('te-batch', 36);
    await answer('te-batch-unit', 112);
    await said(/déjà arrondies/, 'temperage: 8 × 14 is told as truffles rounded first');
    await wrongNotFollowedByRight('temperage, the batch', '113');
    await answer('te-batch-unit', 113);
    await reason('te-dire1', true);
    await reason('te-dire2', true);
    // PRÉVOIR: the clip set by eye, the label typed — 14 for 14,1 (told), then the tablet's clip slid, 154
    await btn('te-guess-0');
    await answer('te-pred-0', 14);
    await said(/Ton étiquette dit 14/, 'temperage: a prediction missed is told by HIS label');
    await page.waitForTimeout(900);
    await w.shot(page, '25-temperage-prediction');
    await page.waitForSelector('[data-k2-btn="te-guess-1"]', { timeout: 60000 });
    await drag([CLIP_X, tubeY(0)], [CLIP_X, tubeY(150)]);
    await placeState((s) => s.clip === 150);
    await btn('te-guess-1');
    await answer('te-pred-1', 154);
    await wrongThenRight('te-reverse', 101, 32, 'temperage, the reverse', '32');
    await answer('te-pave', '188,5');
    await said(/pas de/, 'temperage: a π in a pavé is told');
    await w.shot(page, '26-temperage-pave');
    await answer('te-pave', 60);
    await reason('te-theo', true);
    await wrongThenRight('te-theo-fix', 157, '157,1', 'temperage, Théo', '157,1');
    await copy('temperage', '27-temperage-copy');
    if (!NOVOICE) await noCut('temperage');
  }

  // ── « La guitare »: the wire slid to a joint, the parts into their moulds ──
  if (from('guitare')) {
    if (FROM !== 'guitare') await ride('guitare');
    await until(() => window.__k2.scene() === 'guitare', null, 60000);
    await placeState((s) => s.wire === 0.5, null, 90000);
    await page.waitForSelector('[data-k2-btn^="gu-cut-"]', { timeout: 60000 });
    await w.shot(page, '30-guitare');
    await noCover('guitare');
    await dark('guitare');
    await zeroSize('guitare');
    // the tower: the wire slid to 5 cm, cut — the parts rejoin; then to 10 cm
    await drag([300, wireY(0.5)], [300, wireY(5)]);
    await placeState((s) => s.wire === 5);
    await btn('gu-cut-10');
    await said(/formes collées/, 'guitare: a cut off the joint keeps two shapes glued');
    await w.shot(page, '31-guitare-off-joint');
    await page.waitForSelector('[data-k2-btn="gu-cut-10"]:not([disabled])', { timeout: 30000 });
    await drag([300, wireY(5)], [300, wireY(10)]);
    await placeState((s) => s.wire === 10);
    await btn('gu-cut-10');
    await placeState((s) => s.parts.length === 2);
    // the cylinder carried into its mould; the cone into the cylinder's mould (told), then clicked into its own
    await drag([190, 490], cell('cyl'));
    await placeState((s) => s.fitted.includes('cyl') && s.parts.length === 1);
    await drag([300, 595], cell('cyl'));
    await said(/pointe/, 'guitare: a cone in the cylinder’s mould leaves room');
    await w.shot(page, '32-guitare-misfit');
    await clickAt([300, 595]);
    await clickAt(cell('cone'));
    await placeState((s) => s.parts.length === 0 || s.wire === 0.5, null, 20000);
    // the bite: the wire clicked at 2 cm beside the piece
    await placeState((s) => s.wire === 0.5 && s.parts[0] === 'cyl+dome', null, 60000);
    await page.waitForSelector('[data-k2-btn="gu-cut-2"]', { timeout: 30000 });
    await clickAt([440, wireY(2)]);
    await placeState((s) => s.wire === 2);
    await btn('gu-cut-2');
    await placeState((s) => s.parts.length === 2);
    await drag([190, 610], cell('cyl'));
    await placeState((s) => s.parts.length === 1);
    await drag([300, 617], cell('dome'));
    // the little house
    await placeState((s) => s.wire === 0.5 && s.parts[0] === 'pave+pyr', null, 60000);
    await page.waitForSelector('[data-k2-btn="gu-cut-3"]', { timeout: 30000 });
    await clickAt([450, wireY(3)]);
    await placeState((s) => s.wire === 3);
    await btn('gu-cut-3');
    await placeState((s) => s.parts.length === 2);
    await w.shot(page, '33-guitare-house');
    await drag([190, 595], cell('pave'));
    await placeState((s) => s.parts.length === 1);
    await drag([300, 595], cell('pyr'));
    // the keep: two cuts
    await placeState((s) => s.wire === 0.5 && s.parts[0] === 'pave+cyl+cone', null, 60000);
    await page.waitForSelector('[data-k2-btn="gu-cut-2-12"]', { timeout: 30000 });
    await clickAt([450, wireY(2)]);
    await placeState((s) => s.wire === 2);
    await btn('gu-cut-2-12');
    await placeState((s) => s.parts.length === 2);
    await drag([190, 610], cell('pave'));
    await placeState((s) => s.wire === 0.5 && s.parts[0] === 'cyl+cone', null, 30000);
    await page.waitForSelector('[data-k2-btn="gu-cut-10"]:not([disabled])', { timeout: 30000 });
    await clickAt([450, wireY(10)]);
    await placeState((s) => s.wire === 10);
    await btn('gu-cut-10');
    await placeState((s) => s.parts.length === 2);
    await drag([190, 490], cell('cyl'));
    await placeState((s) => s.parts.length === 1);
    await drag([300, 595], cell('cone'));
    // the pot: its hollow lifted out with the mouse into the cone's mould, the body clicked into the cylinder's
    await page.waitForSelector('[data-cw-piece="hole"]', { timeout: 60000 });
    await page.waitForTimeout(500);
    await w.shot(page, '34-guitare-pot');
    await drag([300, 550], cell('cone'));
    await placeState((s) => s.fitted.includes('cone'), null, 20000);
    await page.waitForSelector('[data-cw-piece="part-0"].is-live', { timeout: 30000 });
    await clickAt([300, 550]);
    await clickAt(cell('cyl'));
    await placeState((s) => s.fitted.includes('cyl'), null, 20000);
    await reason('gu-dire1', true);
    await reason('gu-dire2', true);
    // PRÉVOIR: the pion — a cylinder's mould on every part (told), the cut runs; the hourglass — two cones
    await page.waitForSelector('[data-k2-btn="gu-pred-0"]', { timeout: 60000 });
    await drag(cell('cyl'), [300, 550]);
    await placeState((s) => s.guess[0] === 'cyl');
    await btn('gu-pred-0');
    await said(/chaque partie/, 'guitare: cutting before a mould is on every part is told');
    for (const y of [415, 325]) {
      await clickAt(cell('cyl'));
      await clickAt([300, y]);
    }
    await placeState((s) => s.guess.every((g) => g === 'cyl'));
    await btn('gu-pred-0');
    await said(/ne vont pas/, 'guitare: moulds that do not fit are counted, not corrected');
    await page.waitForTimeout(500);
    await w.shot(page, '35-guitare-prediction');
    await page.waitForSelector('[data-k2-btn="gu-pred-1"]', { timeout: 60000 });
    await clickAt(cell('cone'));
    await clickAt([300, 595]);
    await clickAt(cell('cone'));
    await clickAt([300, 505]);
    await placeState((s) => s.guess.length === 2 && s.guess.every((g) => g === 'cone'));
    await btn('gu-pred-1');
    // the reverse: the dragée's halves, one carried, one clicked
    await page.waitForSelector('[data-cw-piece="half-a"]', { timeout: 60000 });
    await drag([440, 618], [300, 515]);
    await page.waitForTimeout(300);
    await clickAt([160, 618]);
    await placeState((s) => s.parts[0] === 'domeDown+cyl+dome', null, 20000);
    await w.shot(page, '36-guitare-dragee');
    // the trap: the beaker into the cylinder's mould
    await page.waitForSelector('[data-cw-piece="part-0"].is-live', { timeout: 60000 });
    await drag([300, 580], cell('cyl'));
    await said(/pas le même rayon/, 'guitare: the beaker is not a cylinder');
    await w.shot(page, '37-guitare-beaker');
    await reason('gu-theo', true);
    await page.waitForSelector('[data-cw-piece="part-1"].is-live', { timeout: 60000 });
    await drag([410, 617], cell('ball'));
    await said(/ne remplit pas/, 'guitare: the bite’s cap does not fill the ball’s mould');
    await drag([410, 617], cell('dome'));
    await copy('guitare', '38-guitare-copy');
    if (!NOVOICE) await noCut('guitare');
  }

  // ── « La vitrine »: stacked, pressed, punched; the pot pours HIS number ──
  if (from('vitrine')) {
    if (FROM !== 'vitrine') await ride('vitrine');
    await until(() => window.__k2.scene() === 'vitrine', null, 60000);
    await page.waitForSelector('[data-cw-piece="part"].is-live', { timeout: 90000 });
    await w.shot(page, '40-vitrine');
    await noCover('vitrine');
    await dark('vitrine');
    await zeroSize('vitrine');
    // the cone carried onto the tower
    await drag([330, 660], [150, 470]);
    await placeState((s) => s.piece?.join('+') === 'cyl+cone');
    await answer('vi-tour', 40);
    await said(/jonction/, 'vitrine: 40π poured stops at the joint');
    await page.waitForTimeout(1200);
    await w.shot(page, '41-vitrine-tour40');
    await wrongNotFollowedByRight('vitrine, the tower', '44');
    await answer('vi-tour', 44);
    await page.waitForSelector('[data-cw-piece="part"].is-live', { timeout: 60000 });
    await clickAt([330, 674]);
    await answer('vi-bouchee', '6,75');
    // the pot: the cone cutter carried onto it, « Presser »
    await page.waitForSelector('[data-cw-piece="part"].is-live', { timeout: 60000 });
    await drag([330, 630], [150, 550]);
    await btn('vi-press');
    await answer('vi-pot', 128);
    await said(/déborde/, 'vitrine: the hollow added makes the mould overflow');
    await page.waitForTimeout(1200);
    await w.shot(page, '42-vitrine-pot128');
    await answer('vi-pot', 64);
    // the block: four dome cutters, one carried, three clicked
    await page.waitForSelector('[data-cw-piece="part"].is-live', { timeout: 60000 });
    await drag([330, 675], [150, 610]);
    await placeState((s) => s.punches === 1);
    for (let k = 0; k < 3; k += 1) {
      await page.waitForSelector('[data-cw-piece="part"].is-live', { timeout: 10000 });
      await clickAt([330, 675]);
      await page.waitForTimeout(200);
    }
    await placeState((s) => s.punches === 4);
    await w.shot(page, '43-vitrine-block');
    await answer('vi-bloc-pi', 9);
    await answer('vi-bloc', 183);
    await said(/bien plus que 9/, 'vitrine: 192 − 9 is told');
    await answer('vi-bloc', '163,7');
    await reason('vi-dire1', true);
    await reason('vi-dire2', true);
    // PRÉVOIR: the pion against the tower; 30 announced for the pion (told), then the lantern's 57 cm³
    await est('vi-est');
    await answer('vi-pred-0', 30);
    await said(/ras bord/, 'vitrine: a prediction missed is told by HIS number');
    await wrongNotFollowedByRight('vitrine, a prediction', '32,5');
    await page.waitForTimeout(600);
    await w.shot(page, '44-vitrine-prediction');
    await answer('vi-pred-1', 57);
    // the reverse: the tower's top slid to 10 cm (told), then to 13 cm
    await placeState((s) => s.handle === 5, null, 60000);
    await page.waitForSelector('[data-k2-input="vi-reverse"]:not([disabled])', { timeout: 60000 });
    await drag([580, 590], [580, 490]);
    await placeState((s) => s.handle === 10);
    await said(/déborde/, 'vitrine: a cylinder too short is told by HIS height');
    await page.waitForTimeout(1200);
    await w.shot(page, '45-vitrine-reverse');
    await drag([580, 490], [580, 430]);
    await placeState((s) => s.handle === 13);
    await wrongThenRight('vi-coffret', '246,8', '77,2', 'vitrine, the box', '77,2');
    await reason('vi-theo', true);
    await wrongThenRight('vi-theo-fix', 100, 50, 'vitrine, Théo', '50');
    await copy('vitrine', '46-vitrine-copy');
    if (!NOVOICE) await noCut('vitrine');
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
        /27/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (27 truffes)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'moules' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own objects — the ball's rim, the tube's clip, the guitar's wire, the
    // tower's top — moved by hand, pressed and typed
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
        'boule',
        [
          ['the ball’s rim pulled', () => pull('[data-drag="rim"]', 30, 0)],
          ['a radius of 4,5 typed', type('data-cw-lab-r', '4,5')],
        ],
      ],
      [
        'exacte',
        [
          ['the clip pulled up the tube', () => pull('[data-drag="clip"]', 0, -30)],
          ['the precision pressed', press('prec')],
          ['32 typed in front of π', type('data-cw-lab-k', '32')],
        ],
      ],
      [
        'decomposer',
        [
          ['the wire pulled up', () => pull('[data-drag="wire"]', 0, -40)],
          ['10 cm typed', type('data-cw-lab-c', '10')],
          ['the cut pressed', press('cut')],
        ],
      ],
      [
        'assemblage',
        [
          ['the tower’s top pulled', () => pull('[data-drag="top"]', 0, -24)],
          ['13 cm typed', type('data-cw-lab-h', '13')],
          ['the pot chosen', press('piece:pot')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-cw-lab="${kind}"] [data-kb-scene] [data-drag], [data-cw-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-cw-lab] [data-kb-formula] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'moules') w.check(keys === 4, `the end: the four windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__cwLong && { seen: window.__cwLong.seen, long: [...window.__cwLong.long] },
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
    const { page: tp } = await w.teacher({ uid: 9701, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['moules', 'temperage', 'guitare', 'vitrine']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'moules') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-cw-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('moules');
    await tp.waitForTimeout(250);
    await stop('vitrine');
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
      heard.length > 0 && !heard.some((x) => /salle des moules|Trois moules/i.test(x)),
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
