// THE WALK OF « Le chantier du préau » (`preau-site`, lesson `resoudre-un-triangle-rectangle`): played on a running
// vite of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no
// text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control;
// no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a
// student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure
// play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: a jig dragged from the wall onto a corner (one with a hole first), one clicked then a
// corner (the right angle refused); labels dragged onto a frame (the hypotenuse refused) and one clicked then a part; a
// slot of the build sheet clicked, a relation not yet possible and one with the roles exchanged picked, a plank dragged
// into its outline, another clicked; the offcut's corners dragged and clicked into B; the chevron turned by eye; a
// triangle of the truss tapped (the one with one datum first), the montant's label dragged into SHB; the laser turned
// about P to M then N, the 12 m dragged into the triangles.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/preau-site.mjs <outDir>   [PS_FROM=<place>] [PS_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'resoudre-un-triangle-rectangle';
const CHAPTER = 'espace_geometrie';
const w = createWalk('preau-site');

await w.run(async () => {
  const { page } = await w.student({ uid: 9600, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__psLong) return;
      window.__psLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__psLong.seen += 1;
        if (lines > 4) window.__psLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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

  const FROM = process.env.PS_FROM ?? '';
  const NOVOICE = Boolean(process.env.PS_NOVOICE);
  const ORDER = ['', 'gabarits', 'decoupe', 'ferme', 'rush', 'teacher'];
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
          const s = document.querySelector('[data-k2-place]')?.psState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.psState?.() ?? null);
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
    // a verdict waits for the end of the sentence before it (a voice is never cut): up to 12 s for it to come
    for (let k = 0; k < 40 && !re.test(await sayText()); k += 1) await page.waitForTimeout(300);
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
      return [...document.querySelectorAll('.k2-dock, .ps-q, .k2-q, .k2-copy, .ps-value')]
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
      const z = document.querySelector('[data-k2-place] [data-ps-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-ps-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'gabarits') {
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
      /3 m/.test(hookText) && /25°/.test(hookText) && /35°/.test(hookText) && /\?/.test(hookText),
      'the opening question: the roof is drawn with its 3 m, its 25° and 35°, the petit pan asked',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-trois');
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
    await ride('gabarits');
  } else if (FROM !== 'teacher') {
    // the world settles before a jump (a jump at the very first frame of the intro is not taken)
    await page.waitForTimeout(3000);
    await page.evaluate((id) => window.__k2.jump(id), FROM);
  }
  // ── the places' handles: everything is found by its own data attribute (no position guessed) ──
  const center = async (sel) => {
    const b = await page.locator(sel).first().boundingBox();
    if (!b) throw new Error(`no box for ${sel}`);
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  const dragSel = async (fromSel, toSel) => mouseDrag(await center(fromSel), await center(toSel));
  const clickSel = async (sel) => page.mouse.click(...(await center(sel)));
  /** A triangle clicked at its centroid (its box's centre lies on its hypotenuse, under the beam). */
  const clickTri = async (sel) =>
    page.mouse.click(
      ...(await page.evaluate((s) => {
        const g = document.querySelector(s);
        const m = g.getScreenCTM();
        const pts = [...g.points].map((p) => [m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f]);
        return [0, 1].map((k) => pts.reduce((t, p) => t + p[k], 0) / pts.length);
      }, sel)),
    );
  const pick = async (id) => btn(id);

  // ── « Les gabarits »: jigs laid on a frame ──
  if (from('gabarits')) {
    await until(() => window.__k2.scene() === 'gabarits', null, 60000);
    await placeState((s) => s.jigs && s.frame?.ask === 'BC', null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-gabarits');
    await noCover('gabarits');
    await dark('gabarits');
    await zeroSize('gabarits');
    // the sine dragged with the mouse onto A: its arc grips an angle neither known nor asked
    await dragSel('[data-ps-piece="jig-sin"]', '[data-ps-corner="A"]');
    await placeState((s) => s.laid && s.laid[0] === 'sin' && s.laid[2] === false);
    await said(/n.est ni connu ni cherché/, 'gabarits: a jig with a hole is told by its own clamp');
    await w.shot(page, '12-gabarits-hole');
    // the cosine clicked, then the right angle B: refused
    await clickSel('[data-ps-piece="jig-cos"]');
    await placeState((s) => s.picked === 'cos');
    await clickSel('[data-ps-corner="B"]');
    await said(/angle droit est déjà connu/, 'gabarits: a quotient on the right angle is refused');
    // Pythagoras clicked, then a corner: it locks
    await clickSel('[data-ps-piece="jig-pyth"]');
    await placeState((s) => s.picked === 'pyth');
    await clickSel('[data-ps-corner="C"]');
    await placeState((s) => s.laid && s.laid[0] === 'pyth' && s.laid[2] === true);
    await w.shot(page, '13-gabarits-locked');
    // the montant cut at HIS height: too tall, then a root forgotten, then right
    await answer('ga-auvent', '1,6');
    await placeState((s) => s.montant === 1.6);
    await said(/dépasse le chevron/, 'gabarits: HIS montant of 1,6 m overshoots the chevron');
    await wrongNotFollowedByRight('gabarits, the auvent', '1,3');
    await w.shot(page, '14-gabarits-montant-his');
    await answer('ga-auvent', '1,26');
    await said(/dixième/, 'gabarits: a height finer than the tenth is refused');
    await answer('ga-auvent', '1,3');
    // the appentis: Pythagoras tried (a hole, the angle outside), then the sine at A
    await placeState((s) => s.jigs && s.frame?.data?.A === 20, null, 30000);
    await clickSel('[data-ps-piece="jig-pyth"]');
    await clickSel('[data-ps-corner="A"]');
    await said(/angle connu reste dehors/, 'gabarits: Pythagoras on the appentis leaves the angle outside');
    await dragSel('[data-ps-piece="jig-sin"]', '[data-ps-corner="A"]');
    await answer('ga-appentis', '1');
    // the pignon: the tangent at A, HIS angle cut (a wedge of light), then right
    await placeState((s) => s.jigs && s.frame?.ask === 'A', null, 30000);
    await dragSel('[data-ps-piece="jig-tan"]', '[data-ps-corner="A"]');
    await answer('ga-pignon', '71');
    await placeState((s) => s.angle === 71);
    await said(/coin de lumière/, 'gabarits: HIS chevron at 71° leaves a wedge of light');
    await wrongNotFollowedByRight('gabarits, the pignon', '19');
    await w.shot(page, '15-gabarits-wedge');
    await answer('ga-pignon', '19');
    await reason('ga-dire1', true);
    await reason('ga-dire2', true);
    // PRÉVOIR: the sine announced on a frame that needs the cosine — laid, it does not lock; a new frame comes
    await pick('ga-pred-0-sin');
    await said(/ne se verrouille pas/, 'gabarits: a jig announced that does not lock is told');
    await w.shot(page, '16-gabarits-prediction');
    await pick('ga-pred-1-pyth');
    await answer('ga-val-1', '2,2');
    // VARIER: the labels — « ? » on the hypotenuse refused, then two « connu » and a « ? » for the tangent in A
    await placeState((s) => s.tags && !s.tags.q, null, 30000);
    await dragSel('[data-ps-piece="tag-q"]', '[data-ps-part="AC"]');
    await said(/tangente ne tient pas l.hypoténuse/, 'gabarits: a label on the hypotenuse is refused');
    await dragSel('[data-ps-piece="tag-k1"]', '[data-ps-part="A"]');
    await placeState((s) => s.tags.k1 === 'A');
    await clickSel('[data-ps-piece="tag-k2"]');
    await clickSel('[data-ps-part="AB"]');
    await placeState((s) => s.tags.k2 === 'AB');
    await w.shot(page, '17-gabarits-labels');
    await dragSel('[data-ps-piece="tag-q"]', '[data-ps-part="BC"]');
    // the trap: two angles, no length — a jig tried, then a second frame of the same angles
    await pick('ga-trap-cos');
    await placeState((s) => s.twin, null, 30000);
    await w.shot(page, '18-gabarits-twin');
    await reason('ga-malo', true);
    await answer('ga-malo-fix', '2');
    await said(/dépasse/, 'gabarits: Malo, HIS montant of 2 m overshoots');
    await answer('ga-malo-fix', '1,2');
    await copy('gabarits', '19-gabarits-copy');
    if (!NOVOICE) await noCut('gabarits');
  }

  // ── « L’établi »: a panel cut from its build sheet ──
  if (from('decoupe')) {
    if (FROM !== 'decoupe') await ride('decoupe');
    await placeState((s) => s.live?.length === 3, null, 90000);
    await w.shot(page, '20-decoupe');
    await noCover('decoupe');
    await dark('decoupe');
    await zeroSize('decoupe');
    // the montant's slot clicked; a relation not yet possible, then one with the roles exchanged: cut and seen
    await clickSel('[data-ps-slot="BC"]');
    await pick('de-rel-BC-pyth');
    await said(/traverse n.est pas encore connue/, 'decoupe: a relation whose parts are not known yet says which');
    await pick('de-rel-BC-wrong');
    await placeState((s) => s.laid.BC === 285);
    await said(/dépasse/, 'decoupe: the roles exchanged cut a montant of 285 cm, seen overshooting');
    await wrongNotFollowedByRight('decoupe, the roles', '93');
    await w.shot(page, '21-decoupe-roles');
    await pick('de-rel-BC-sinA');
    // HIS value with decimals: the saw rounds it to the cm
    await answer('de-cut-BC', '92,7');
    await placeState((s) => s.plank?.v === 93);
    await dragSel('[data-ps-piece="plank"]', '[data-ps-outline="BC"]');
    await placeState((s) => s.vals.BC === 93);
    await w.shot(page, '22-decoupe-plank');
    // the traverse: the cosine, a wrong cut (too short), then right; the plank clicked
    await placeState((s) => s.live.includes('AB'));
    await clickSel('[data-ps-slot="AB"]');
    await pick('de-rel-AB-cosA');
    await answer('de-cut-AB', '250');
    await said(/n.atteint pas/, 'decoupe: HIS traverse of 250 cm is told short');
    await answer('de-cut-AB', '285');
    await placeState((s) => s.plank?.v === 285);
    await clickSel('[data-ps-piece="plank"]');
    // the angle in C: the offcut's two corners laid in B (one dragged, one clicked), then typed
    await placeState((s) => s.live.includes('C'));
    await clickSel('[data-ps-slot="C"]');
    await placeState((s) => s.corners && !s.corners.A);
    await mouseDrag(await center('[data-ps-piece="corner-A"]'), await pt(625, 420));
    await page.waitForTimeout(300);
    if (!(await page.evaluate(() => document.querySelector('[data-k2-place]').psState().corners?.A)))
      await clickSel('[data-ps-piece="corner-A"]');
    await clickSel('[data-ps-piece="corner-C"]');
    await placeState((s) => s.corners?.A && s.corners?.C);
    await w.shot(page, '23-decoupe-corners');
    await answer('de-corner-C', '18');
    await said(/coin de lumière/, 'decoupe: HIS angle of 18° in C is told');
    await answer('de-corner-C', '72');
    // the console: the angle by its tangent, the other by the corners, the chevron by Pythagoras
    await placeState((s) => s.live?.length === 3 && s.vals.AB === 180, null, 60000);
    await clickSel('[data-ps-slot="A"]');
    await pick('de-rel-A-tanA');
    await answer('de-cut-A', '24');
    await placeState((s) => s.live.includes('C'));
    await clickSel('[data-ps-slot="C"]');
    await placeState((s) => s.corners && !s.corners.A);
    await clickSel('[data-ps-piece="corner-A"]');
    await clickSel('[data-ps-piece="corner-C"]');
    await answer('de-corner-C', '66');
    await placeState((s) => s.live.includes('AC'));
    await clickSel('[data-ps-slot="AC"]');
    await pick('de-rel-AC-pyth');
    await answer('de-cut-AC', '197');
    await clickSel('[data-ps-piece="plank"]');
    await reason('de-dire1', true);
    await reason('de-dire2', true);
    // PRÉVOIR: the chevron turned by eye, a wrong announce (the piece cut to it), a new piece
    await placeState((s) => s.eye !== null, null, 30000);
    await mouseDrag(
      await center('[data-ps-handle="chev"]'),
      (await center('[data-ps-handle="chev"]')).map((x, i) => x + (i ? 40 : 10)),
    );
    await w.shot(page, '24-decoupe-eye');
    await btn('de-eye-ok');
    await answer('de-pred-0', '30');
    await said(/Tu as annoncé 30/, 'decoupe: a prediction missed is told by HIS number');
    await wrongNotFollowedByRight('decoupe, a prediction', '23');
    await answer('de-pred-1', '140');
    await wrongThenRight('de-reverse', '30', '21', 'decoupe, the reverse', '21');
    // the trap: the montant, then Malo's traverse from the rounded montant under the loupe
    await answer('de-trap-bc', '154');
    await placeState((s) => s.loupe === 1, null, 30000);
    await w.shot(page, '25-decoupe-loupe');
    await answer('de-trap-ab', '111');
    await said(/vide/, 'decoupe: the traverse of 111 cm still leaves a gap under the loupe');
    await answer('de-trap-ab', '112');
    await reason('de-malo', true);
    await copy('decoupe', '26-decoupe-copy');
    if (!NOVOICE) await noCut('decoupe');
  }

  // ── « La ferme »: two triangles side by side, the school's clock ──
  if (from('ferme')) {
    if (FROM !== 'ferme') await ride('ferme');
    await until(() => window.__k2.scene() === 'ferme', null, 60000);
    await page.waitForSelector('[data-ps-tri="SHB"]', { timeout: 90000 });
    await w.shot(page, '30-ferme');
    await noCover('ferme');
    await dark('ferme');
    await zeroSize('ferme');
    await placeState((s) => s.hits, null, 60000);
    await clickTri('[data-ps-tri="SHB"]');
    await said(/une seule donnée/, 'ferme: the triangle with one datum is told');
    await clickTri('[data-ps-tri="ASH"]');
    await placeState((s) => s.lit === 'ASH' && s.montant === null);
    await wrongThenRight('fe-sh', '150', '130', 'ferme, the montant', '130');
    // the montant's label dragged into ASH (it is already there), then into SHB
    await placeState((s) => s.tag?.live, null, 30000);
    await mouseDrag(await center('[data-ps-piece="montant"]'), await pt(400, 393));
    await said(/déjà dans ce triangle/, 'ferme: the montant dropped in its own triangle is told');
    await mouseDrag(await center('[data-ps-piece="montant"]'), await pt(653, 393));
    await placeState((s) => s.tag?.at === 'SHB');
    await w.shot(page, '31-ferme-carried');
    await answer('fe-sb', '180');
    await said(/n.atteint pas la traverse/, 'ferme: HIS petit pan of 180 cm is told short');
    await answer('fe-sb', '202');
    // the clock: the laser turned about P to M (28°) then N (33°)
    await placeState((s) => s.mode === 'facade', null, 60000);
    await page.waitForSelector('[data-ps-handle="laser"]', { timeout: 60000 });
    await placeState((s) => s.laserLive, null, 60000);
    await mouseDrag(
      await center('[data-ps-handle="laser"]'),
      await pt(660, 640 - 560 * Math.tan((28 * Math.PI) / 180)),
    );
    await placeState((s) => s.tris.includes('PFM') && s.laserLive, null, 60000);
    await mouseDrag(
      await center('[data-ps-handle="laser"]'),
      await pt(660, 640 - 560 * Math.tan((33 * Math.PI) / 180)),
    );
    await placeState((s) => s.tris.includes('PFN'), null, 30000);
    await placeState((s) => s.pf === 'home', null, 30000);
    await mouseDrag(await center('[data-ps-piece="pf"]'), await pt(430, 560));
    await placeState((s) => s.pf === 'in');
    await w.shot(page, '32-ferme-clock');
    await wrongThenRight('fe-fm', '6,5', '6,4', 'ferme, FM', '6,4');
    await answer('fe-fn', '7,8');
    await answer('fe-mn', '1,5');
    await placeState((s) => s.ribbon === 1.5);
    await said(/ruban/, 'ferme: HIS ribbon of 1,5 m is told');
    await w.shot(page, '33-ferme-ribbon');
    await answer('fe-mn', '1,4');
    await reason('fe-dire1', true);
    await reason('fe-dire2', true);
    await answer('fe-pred-0', '150');
    await said(/Tu avais annoncé 150/, 'ferme: a prediction missed is told by HIS number');
    await wrongNotFollowedByRight('ferme, a prediction', '154');
    await w.shot(page, '34-ferme-prediction');
    await answer('fe-pred-1', '101');
    await wrongThenRight('fe-reverse', '50', '242', 'ferme, the reverse', '242');
    await answer('fe-trap', '33');
    await said(/ne retombe pas/, 'ferme: HIS angle of 33° is told');
    await answer('fe-trap', '40');
    await reason('fe-malo', true);
    await copy('ferme', '35-ferme-copy');
    if (!NOVOICE) await noCut('ferme');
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
        /2,2/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (SB ≈ 2,2 m)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'gabarits' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own objects — the frame's labels, the chevron's end, the truss's ridge and feet —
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
        'outil',
        [
          ['the traverse labelled « ? »', press('part:AB')],
          ['its label taken off', press('part:AB')],
          ['the montant labelled « connu »', press('part:BC')],
          ['the montant labelled « ? »', press('part:BC')],
          ['the angle in C labelled « connu »', press('part:C')],
        ],
      ],
      [
        'resoudre',
        [
          ['the chevron’s end pulled', () => pull('[data-drag="end"]', -30, 20)],
          ['an angle of 30° typed', type('data-ps-lab-a', '30')],
          ['a chevron of 200 cm typed', type('data-ps-lab-c', '200')],
        ],
      ],
      [
        'accoles',
        [
          ['the ridge S pulled up', () => pull('[data-drag="S"]', 0, -20)],
          ['the foot B pulled away', () => pull('[data-drag="B"]', 120, 0)],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-ps-lab="${kind}"] [data-kb-scene] [data-drag], [data-ps-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-ps-lab] [data-kb-formula] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'gabarits') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__psLong && { seen: window.__psLong.seen, long: [...window.__psLong.long] },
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
    const { page: tp } = await w.teacher({ uid: 9601, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['gabarits', 'decoupe', 'ferme']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'gabarits') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-ps-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('gabarits');
    await tp.waitForTimeout(250);
    await stop('ferme');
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
      heard.length > 0 && !heard.some((x) => /atelier de M|tréteaux|gabarit/i.test(x)),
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
