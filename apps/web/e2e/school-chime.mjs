// THE WALK OF « La nouvelle sonnerie » (`school-chime`, lesson `probabilite-deux-epreuves`): played on a running vite
// of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no
// text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no
// control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop)
// and as a student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the
// ride (pure play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: a bell struck before a bar (told), a bar then a bell struck for each chime; a label carried
// to the wrong edge (refused), labels carried and others clicked then their edge clicked; the cup carried onto the tray,
// then clicked; a cell of another measure tapped (told), a stroke of the brush along the 7's diagonal, the 2 and the 12
// tapped; a stand of another count clicked (told), then the 9; the wheel clicked until three chimes; a film carried onto
// a wrong row (told), carried again onto the la's, the other clicked then its cell; the felt's corner dragged too far
// and too short (told), then a cell clicked; the felt dragged to 25 cells; a cell lifted that is not (la ; la) (told).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/school-chime.mjs <outDir>   [CR_FROM=carillon|menuet|loge|last]
//   [CR_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'probabilite-deux-epreuves';
const CHAPTER = 'organisation_gestion_donnees_fonctions';
const w = createWalk('school-chime');

await w.run(async () => {
  const { page } = await w.student({ uid: 9720, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__crLong) return;
      window.__crLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__crLong.seen += 1;
        if (lines > 4) window.__crLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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

  const FROM = process.env.CR_FROM ?? '';
  const NOVOICE = Boolean(process.env.CR_NOVOICE);
  const ORDER = ['', 'carillon', 'menuet', 'loge', 'last', 'teacher'];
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
          const s = document.querySelector('[data-k2-place]')?.crState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.crState?.() ?? null);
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
      return [...document.querySelectorAll('.k2-dock, .cr-q, .k2-q, .k2-copy, .cr-counter, .cr-his, .cr-formula')]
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
      const z = document.querySelector('[data-k2-place] [data-cr-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-cr-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'carillon') {
      await page.waitForTimeout(2500);
      await w.shot(page, '10-ride');
    }
    await page.evaluate(() => window.__k2.boost(4));
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 120000);
    if (to !== 'last') await until((id) => window.__k2.scene() === id, to, 60000);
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
      /7 parts/.test(hookText) && /couloir/.test(hookText),
      'the opening question: the wheel of 7 equal parts is drawn in the corridor',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-deux');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('carillon');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM === 'last' ? 'rush' : FROM);

  // ── the place's own things, found by their node (a click lands on the thing's centre) ──
  const node = (sel) => page.locator(`[data-k2-place] ${sel}`).first();
  const centre = async (sel) => {
    // a thing repainted between the wait and the measure has no box for a moment: measured again
    for (let k = 0; k < 40; k += 1) {
      const b = (await node(sel).count())
        ? await node(sel)
            .boundingBox({ timeout: 2000 })
            .catch(() => null)
        : null;
      if (b) return [b.x + b.width / 2, b.y + b.height / 2];
      await page.waitForTimeout(150);
    }
    const seen = await page.evaluate(
      (q) =>
        [...document.querySelectorAll(q)].map(
          (n) => `${n.closest('[data-k2-place]') ? 'in' : 'out'}:${n.outerHTML.slice(0, 160)}`,
        ),
      `[data-k2-place] ${sel}`,
    );
    throw new Error(`no box for ${sel} (${seen.length} found: ${seen.join(' | ')})`);
  };
  /** The screen point of a cell's bottom-right corner, `inset` px inside. */
  const cellCorner = async (rc, inset = 3) => {
    const [x, y] = await centre(`[data-cr-cell="${rc}"]`);
    const b = await node(`[data-cr-cell="${rc}"]`).boundingBox();
    return [x + b.width / 2 - inset, y + b.height / 2 - inset];
  };
  /** A real click on a thing's centre — the thing must be what lies under the mouse there (nothing covers it). */
  const hit = async (sel) => {
    const at = await centre(sel);
    const top = await page.evaluate(
      ([x, y, q]) => {
        const n = document.elementFromPoint(x, y);
        return n?.closest(`[data-k2-place] ${q}`) ? null : `${n?.tagName}.${n?.getAttribute('class') ?? ''}`;
      },
      [...at, sel],
    );
    if (top) w.check(false, `${sel} is under the mouse at its centre (covered by ${top})`);
    await page.mouse.click(...at);
  };
  /** A fraction typed in its two fields (numerator over denominator), then « Valider ✓ ». */
  const frac = async (id, p, q) => {
    const fp = page.locator(`[data-k2-input="${id}-p"]:not([disabled])`).first();
    await fp.waitFor({ timeout: 90000 });
    await fp.fill(String(p));
    await page.locator(`[data-k2-input="${id}-q"]`).first().fill(String(q));
    await btn(`${id}-ok`);
  };
  /** After a wrong fraction, the right one is not in Zéro's card (read in its formulas' sources). */
  const fracNotShown = async (where, p, q) => {
    await page.waitForTimeout(400);
    const html = await page.locator('[data-k2-say-text]').innerHTML();
    w.check(!html.includes(`{${p}}{${q}}`), `${where}: after a wrong answer, the right one (${p}/${q}) is not shown`);
  };
  const wrongFracThenRight = async (id, wrong, right, where) => {
    await frac(id, ...wrong);
    await fracNotShown(where, ...right);
    await frac(id, ...right);
  };
  const est = async (id) => {
    const b = page.locator(`[data-k2-btn^="${id}-"]`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };

  // ── « Le carillon »: the bars and the bells struck, the labels to the board's edges ──
  if (from('carillon')) {
    await until(() => window.__k2.scene() === 'carillon', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-cr-bar].is-live', { timeout: 90000 });
    await page.waitForTimeout(300);
    await w.shot(page, '11-carillon');
    await noCover('carillon');
    await dark('carillon');
    await zeroSize('carillon');
    // a bell before a bar: told
    await hit('[data-cr-bell="0"]');
    await said(/commence par une lame/, 'carillon: a bell struck first is told');
    // every bar then every bell, with the mouse: six chimes pinned (do-mi, Nora's, says « déjà »)
    for (let i = 0; i < 2; i += 1)
      for (let j = 0; j < 3; j += 1) {
        await hit(`[data-cr-bar="${i}"]`);
        await hit(`[data-cr-bell="${j}"]`);
        await page.waitForTimeout(250);
        if (i === 0 && j === 0) await said(/déjà au tableau/, 'carillon: Nora’s chime again is told');
      }
    await placeState((s) => s.pinned.length === 6);
    await w.shot(page, '12-carillon-six');
    // the labels: a bell carried to the LEFT edge — refused
    await placeState((s) => s.labels && s.labels.bell.length === 5, null, 60000);
    await page.waitForTimeout(400);
    await w.shot(page, '13-carillon-labels');
    const LEFT = (r) => [556 - 24, 128 + 56 * r + 28];
    const TOP = (c) => [556 + 56 * c + 28, 128 - 12];
    await mouseDrag(await centre('[data-cr-piece="bell-0"]'), await pt(...LEFT(2)));
    await said(/bord gauche reçoit la 1re note/, 'carillon: a bell label on the left edge is refused');
    await placeState((s) => s.labels.bell.includes(0));
    // carried with the mouse: the bell to the top, a bar to the left
    await mouseDrag(await centre('[data-cr-piece="bell-0"]'), await pt(...TOP(0)));
    await placeState((s) => s.cols.length === 1);
    await mouseDrag(await centre('[data-cr-piece="bar-0"]'), await pt(...LEFT(0)));
    await placeState((s) => s.rows.length === 1);
    // the others: clicked, then their edge clicked
    for (const id of ['bar-1', 'bar-2', 'bell-1', 'bell-2', 'bell-3', 'bell-4']) {
      await hit(`[data-cr-piece="${id}"]`);
      await page.waitForSelector(`[data-k2-place] [data-cr-edge]`, { timeout: 10000 });
      await hit(`[data-cr-edge="${id.startsWith('bar') ? 'left' : 'top'}"]`);
      await page.waitForTimeout(150);
    }
    await placeState((s) => s.rows.length === 3 && s.cols.length === 5);
    await w.shot(page, '14-carillon-board');
    await answer('ca-count', 8);
    await said(/8 compte les notes/, 'carillon: 8 (the notes added) is told by HIS number');
    await wrongNotFollowedByRight('carillon, the count', '15');
    await answer('ca-count', 15);
    await reason('ca-dire1', true);
    await reason('ca-dire2', true);
    // PRÉVOIR: 4 bars and 7 bells — 11 announced, the machine fills the board, other racks come
    await est('ca-est-0');
    await answer('ca-pred-0', 11);
    await said(/Tu as annoncé 11/, 'carillon: a prediction missed is told by HIS number');
    await wrongNotFollowedByRight('carillon, a prediction', '28');
    await placeState((s) => s.counter === 28, null, 15000);
    await w.shot(page, '15-carillon-prediction');
    await est('ca-est-1');
    await answer('ca-pred-1', 30);
    await reason('ca-why', true);
    // the reverse: 14 chimes with 2 bars
    await wrongThenRight('ca-reverse', 6, 7, 'carillon, the reverse', '7 clochettes');
    // the trap: one rack used twice — the three blinking cells tapped
    for (let k = 0; k < 3; k += 1) {
      await placeState((s) => s.blink, null, 30000);
      const b = await page.evaluate(() => document.querySelector('[data-k2-place]').crState().blink);
      await hit(`[data-cr-cell="${b}"]`);
      await placeState((s, a) => s.blink !== a, b, 30000);
    }
    await w.shot(page, '16-carillon-twice');
    await wrongThenRight('ca-twice', 6, 9, 'carillon, the trap', '= 9');
    await reason('ca-theo', true);
    await wrongThenRight('ca-theo-count', 8, 12, 'carillon, Théo', '12');
    await copy('carillon', '17-carillon-copy');
    if (!NOVOICE) await noCut('carillon');
  }

  // ── « Le menuet aux dés »: the cup thrown, the brush on the score, the stands ──
  if (from('menuet')) {
    if (FROM !== 'menuet') await ride('menuet');
    await until(() => window.__k2.scene() === 'menuet', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-cr-piece="cup"]', { timeout: 90000 });
    await w.shot(page, '20-menuet');
    await noCover('menuet');
    await dark('menuet');
    await zeroSize('menuet');
    // the cup carried onto the tray with the mouse, then clicked twice
    await mouseDrag(await centre('[data-cr-piece="cup"]'), await pt(370, 280));
    await placeState((s) => s.throws === 1, null, 15000);
    for (let k = 2; k <= 3; k += 1) {
      await page.waitForSelector('[data-k2-place] [data-cr-piece="cup"]', { timeout: 15000 });
      await hit('[data-cr-piece="cup"]');
      await placeState((s, a) => s.throws === a, k, 15000);
    }
    await w.shot(page, '21-menuet-throws');
    // the brush: a cell of the measure 2 tapped while the 7 is asked — told
    await placeState((s) => s.mode === 'brush' && s.target[0] === 7, null, 90000);
    await hit('[data-cr-cell="0-0"]');
    await said(/appelle le pupitre 2/, 'menuet: a cell of another measure is told by its stand');
    // a stroke of the brush along the 7's diagonal, with the mouse
    await mouseDrag(await centre('[data-cr-cell="0-5"]'), await centre('[data-cr-cell="5-0"]'));
    await placeState((s) => s.target?.[0] === 2, null, 30000);
    await w.shot(page, '22-menuet-seven');
    await hit('[data-cr-cell="0-0"]');
    await placeState((s) => s.target?.[0] === 12, null, 30000);
    await hit('[data-cr-cell="5-5"]');
    await placeState((s) => s.stacks && Object.keys(s.stacks).length === 11, null, 60000);
    await page.waitForTimeout(500);
    await w.shot(page, '23-menuet-cascade');
    await frac('me-prob', 1, 11);
    await said(/compte les pupitres/, 'menuet: 1/11 (the stands counted) is told');
    await fracNotShown('menuet, the measure 7', 6, 36);
    await frac('me-prob', 6, 36);
    await reason('me-dire1', true);
    await reason('me-dire2', true);
    // PRÉVOIR: the measure 10 — 1/11 announced, the score paints itself, another measure comes
    await est('me-est-0');
    await frac('me-pred-0', 1, 11);
    await said(/Tu as annoncé/, 'menuet: a prediction missed is told by HIS fraction');
    await fracNotShown('menuet, a prediction', 3, 36);
    await w.shot(page, '24-menuet-prediction');
    await est('me-est-1');
    await frac('me-pred-1', 6, 36);
    await reason('me-why', true);
    // the reverse: the stand 5 itself, the 6 (told by its count), then the 9
    await placeState((s) => s.mode === 'stand', null, 60000);
    await hit('[data-cr-stand="5"]');
    await said(/pupitre 5 lui-même/, 'menuet: the 5 itself is told');
    await hit('[data-cr-stand="6"]');
    await said(/Le pupitre 6 a 5 cases/, 'menuet: a stand of another count is told by its count');
    await w.shot(page, '25-menuet-reverse');
    await hit('[data-cr-stand="9"]');
    await placeState((s) => s.mode === 'off', null, 15000);
    // the trap: one wheel of 11 parts
    await placeState((s) => s.wheel, null, 30000);
    await frac('me-wheel', 6, 36);
    await said(/pas de dé rouge/, 'menuet: the dice’s fraction on the wheel is told');
    await fracNotShown('menuet, the wheel', 1, 11);
    await w.shot(page, '26-menuet-wheel');
    await frac('me-wheel', 1, 11);
    await reason('me-theo', true);
    await wrongFracThenRight('me-theo-prob', [2, 36], [3, 36], 'menuet, Théo');
    await copy('menuet', '27-menuet-copy');
    if (!NOVOICE) await noCut('menuet');
  }

  // ── « La loge de la sonnerie »: the wheel spun twice, the films, the felt ──
  if (from('loge')) {
    if (FROM !== 'loge') await ride('loge');
    await until(() => window.__k2.scene() === 'loge', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-cr-wheel]', { timeout: 90000 });
    await w.shot(page, '30-loge');
    await noCover('loge');
    await dark('loge');
    await zeroSize('loge');
    // the wheel clicked until three chimes (a click while it turns does nothing)
    for (let k = 0; k < 10 && (await node('[data-cr-wheel]').count()); k += 1) {
      await hit('[data-cr-wheel]');
      await page.waitForTimeout(1800);
    }
    w.check((await node('[data-cr-wheel]').count()) === 0, 'loge: three chimes spun, the wheel rests');
    await w.shot(page, '31-loge-spun');
    // film A carried onto the do's row (told), again onto the la's; film B clicked then a cell of the la's column
    await page.waitForSelector('[data-k2-place] [data-cr-piece="filmA"]', { timeout: 60000 });
    await mouseDrag(await centre('[data-cr-piece="filmA"]'), await centre('[data-cr-cell="0-1"]'));
    await said(/ligne du do n’a pas de la/, 'loge: a film on a wrong row is told');
    await placeState((s) => s.films.a === 0);
    await w.shot(page, '32-loge-film-wrong');
    await mouseDrag(await centre('[data-cr-piece="filmA"]'), await centre('[data-cr-cell="3-1"]'));
    await placeState((s) => s.films.a === 3);
    await hit('[data-cr-piece="filmB"]');
    await page.waitForTimeout(300);
    await hit('[data-cr-cell="0-3"]');
    await placeState((s) => s.films.b === 3);
    await w.shot(page, '33-loge-films');
    await answer('lo-count', 8);
    await said(/compte la prend deux fois/, 'loge: 4 + 4 is told (the corner counted twice)');
    await wrongNotFollowedByRight('loge, the count', '7 cases');
    await answer('lo-count', 7);
    // the felt: its corner dragged too far (told), too short (told), then a cell clicked
    await page.waitForSelector('[data-k2-place] [data-cr-handle="felt"]', { timeout: 60000 });
    await mouseDrag(await centre('[data-cr-handle="felt"]'), await cellCorner('3-3'));
    await said(/elle a un la/, 'loge: a felt too big names a covered cell with a la');
    await mouseDrag(await centre('[data-cr-handle="felt"]'), await cellCorner('0-0'));
    await said(/n’a pas de la, et elle sonne encore/, 'loge: a felt too small names a low cell still ringing');
    await w.shot(page, '34-loge-felt-small');
    await hit('[data-cr-cell="2-2"]');
    await placeState((s) => !s.feltLive && s.felt[0] === 3, null, 15000);
    await wrongFracThenRight('lo-least', [9, 16], [7, 16], 'loge, at least one la');
    // the wheel of six: the felt by a click
    await placeState((s) => s.parts.length === 6 && s.feltLive, null, 60000);
    await hit('[data-cr-cell="2-2"]');
    await wrongFracThenRight('lo-six', [9, 36], [27, 36], 'loge, the wheel of six');
    await reason('lo-dire1', true);
    await reason('lo-dire2', true);
    await est('lo-est-0');
    await frac('lo-pred-0', 4, 9);
    await said(/Tu as annoncé/, 'loge: a prediction missed is told by HIS fraction');
    await fracNotShown('loge, a prediction', 5, 9);
    await w.shot(page, '35-loge-prediction');
    await est('lo-est-1');
    await frac('lo-pred-1', 8, 9);
    await reason('lo-why', true);
    // the reverse: 16 cells by a click (told), 25 by the mouse; the low parts typed
    await placeState((s) => s.parts.length === 8 && s.feltLive, null, 60000);
    await hit('[data-cr-cell="3-3"]');
    await said(/couvre 16 cases/, 'loge: a felt of another size is told by its count');
    await mouseDrag(await centre('[data-cr-handle="felt"]'), await cellCorner('4-4'));
    await placeState((s) => !s.feltLive && s.felt[0] === 5, null, 15000);
    await w.shot(page, '36-loge-reverse');
    await wrongThenRight('lo-reverse', 4, 5, 'loge, the reverse', '5 parts');
    // the trap: exactly one la — a cell that is not (la ; la) lifted (told), then the corner
    await placeState((s) => s.parts.length === 4 && s.films.a === 3 && s.lift, null, 60000);
    await hit('[data-cr-cell="0-3"]');
    await said(/n’a qu’un la, ou aucun/, 'loge: another cell lifted is told');
    await hit('[data-cr-cell="3-3"]');
    await placeState((s) => s.lifted, null, 15000);
    await w.shot(page, '37-loge-exact');
    await wrongFracThenRight('lo-exact', [7, 16], [6, 16], 'loge, exactly one la');
    await reason('lo-theo', true);
    await wrongFracThenRight('lo-theo-prob', [4, 4], [3, 4], 'loge, Théo');
    await copy('loge', '38-loge-copy');
    if (!NOVOICE) await noCut('loge');
  }

  if (from('last')) {
    if (FROM !== 'last') await ride('last');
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
        /13/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (13 sur 49)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'carillon' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own objects — the board's corner, the stands' mark, the felt — moved by
    // hand, pressed and typed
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
        'tableau',
        [
          ['the board’s corner pulled', () => pull('[data-drag="corner"]', -70, 0)],
          ['a bar added', press('addBar')],
          ['3 bars typed', type('data-cr-lab-a', '3')],
          ['7 bells typed: 21 chimes', type('data-cr-lab-b', '7')],
        ],
      ],
      [
        'cases',
        [
          ['the mark slid along the stands', () => pull('[data-drag="mark"]', -60, 0)],
          ['a red die of 4 faces', press('n:4')],
          ['back to 6 faces', press('n:6')],
          ['the sum 10 typed', type('data-cr-lab-s', '10')],
        ],
      ],
      [
        'aumoins',
        [
          ['the felt’s corner pulled', () => pull('[data-drag="felt"]', -50, -50)],
          ['the two films', press('films')],
          ['a part taken off', press('n:-1')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-cr-lab="${kind}"] [data-kb-scene] [data-drag], [data-cr-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-cr-lab] [data-kb-formula] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'carillon') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__crLong && { seen: window.__crLong.seen, long: [...window.__crLong.long] },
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
    const { page: tp } = await w.teacher({ uid: 9721, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['carillon', 'menuet', 'loge']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'carillon') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-cr-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('carillon');
    await tp.waitForTimeout(250);
    await stop('loge');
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
      heard.length > 0 && !heard.some((x) => /salle de musique|lames graves|casier/i.test(x)),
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
