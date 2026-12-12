// THE WALK OF « Les carreaux de ciment » (`tile-workshop`, lesson `frises-pavages-rosaces`): played on a running vite of
// this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text
// under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no
// voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a
// student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure
// play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: the wall's tracing laid unmoved (told), slid 20 cm, slid onto a mirrored flag (told by
// HIS flag), flipped over a line of two nodes, turned about a pin by its grip (half, quarter ↺ and ↻), enlarged × 2 by
// its grip; the rosace's tracing turned freely (between the petals, two petals: told; one petal), the rule turned and
// folded (off an axis: told; three axes), the pinwheel folded twice; the floor's pin carried onto the cross, a stamp
// angle that overlaps (told), the pin carried a node off (told) and back; the fiche's three benches (the strip of
// tiles, the rosace and its tracing, the stamp).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/tile-workshop.mjs <outDir>   [TW_FROM=<place>] [TW_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'frises-pavages-rosaces';
const CHAPTER = 'espace_geometrie';
const w = createWalk('tile-workshop');

await w.run(async () => {
  const { page } = await w.student({ uid: 9600, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__twLong) return;
      window.__twLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__twLong.seen += 1;
        if (lines > 4) window.__twLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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

  const FROM = process.env.TW_FROM ?? '';
  const NOVOICE = Boolean(process.env.TW_NOVOICE);
  const ORDER = ['', 'mur', 'rosace', 'sol', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 });
    // a button that does not take the click: the screen is kept, to see what covers it
    await b.click({ timeout: 20000 }).catch(async (err) => {
      await w.shot(page, `stuck-${id}`);
      throw err;
    });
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
          const s = document.querySelector('[data-k2-place]')?.twState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.twState?.() ?? null);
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
  /** Zéro says it within a few seconds (the stamps or a tracing run first, then the world tells what it did). */
  const said = async (re, what) => {
    await page
      .waitForFunction(
        ([src, flags]) => new RegExp(src, flags).test(document.querySelector('[data-k2-say-text]')?.textContent ?? ''),
        [re.source, re.flags],
        { timeout: 8000 },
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
      return [...document.querySelectorAll('.k2-dock, .k2-q, .k2-copy')]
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
      const z = document.querySelector('[data-k2-place] [data-tw-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-tw-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'mur') {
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
      await page.locator('[data-k2-labhost] [data-ll-close], [data-k2-labhost] [data-wb-close]').first().click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    const hookText = await page.locator('[data-k2-card="hook"] svg').first().textContent();
    w.check(/9 pétales/.test(hookText), 'the opening question: the plan of the flower of 9 petals is drawn');
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-quarante');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('mur');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  const est = async (id) => btn(id);
  const rad = (a) => (a * Math.PI) / 180;
  /** The real mouse along an arc about `c` (the scene's units, y down; angles ↺ positive), 3° a step. */
  const arcDrag = async (c, r, a0, a1) => {
    const at = (a) => pt(c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a)));
    await page.mouse.move(...(await at(a0)));
    await page.mouse.down();
    const n = Math.max(2, Math.round(Math.abs(a1 - a0) / 3));
    for (let k = 1; k <= n; k += 1) await page.mouse.move(...(await at(a0 + ((a1 - a0) * k) / n)));
    await page.mouse.up();
  };
  const stateNow = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.twState?.() ?? null);

  // ── the places' geometry (tileWorkshop/field.js), in the scene's viewBox ──
  const K1 = 9;
  const panel = (w, h) => ({ x0: 480 - (K1 * w) / 2, y0: 372 + (K1 * h) / 2 });
  const wallPt = (P, [x, y]) => pt(P.x0 + K1 * x, P.y0 - K1 * y);
  const mid = (Q) => [Q.reduce((s, p) => s + p[0], 0) / Q.length, Q.reduce((s, p) => s + p[1], 0) / Q.length];
  /** A point inside HIS tracing: the flag's pennant (a triangle), or the square's middle. */
  const inside = (his) => (his.length === 6 ? mid([his[2], his[3], his[4]]) : mid(his));
  /** THE TRACING slid by the real mouse: from inside it, by `v` centimetres. */
  const slide = async (P, v) => {
    const s = await stateNow();
    const a = inside(s.his);
    await mouseDrag(await wallPt(P, a), await wallPt(P, [a[0] + v[0], a[1] + v[1]]));
    await page.waitForTimeout(150);
  };
  const slid = async (P, v) => {
    const s0 = await stateNow();
    await slide(P, v);
    const s1 = await stateNow();
    const d = [mid(s1.his)[0] - mid(s0.his)[0], mid(s1.his)[1] - mid(s0.his)[1]];
    w.check(
      Math.abs(d[0] - v[0]) < 0.01 && Math.abs(d[1] - v[1]) < 0.01,
      `mur: the tracing slid by the hand (${d.join(', ')} cm)`,
    );
  };
  /** A node of the wall tapped (its own target: a replayed tap names its node). */
  const node = async (x, y) => {
    const sel = `[data-tw-node="${x}_${y}"] .tw-node-dot`;
    await page.waitForSelector(sel, { state: 'attached', timeout: 15000 }).catch(async (err) => {
      await w.shot(page, `stuck-node-${x}_${y}`);
      throw new Error(`${err.message} — state ${JSON.stringify(await stateNow())}`);
    });
    const c = await page.evaluate((sel) => {
      const r = document.querySelector(sel).getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    }, sel);
    const top = await page.evaluate(
      ([x, y]) =>
        document.elementFromPoint(x, y)?.closest('[data-tw-node]')?.dataset.twNode ??
        document.elementFromPoint(x, y)?.outerHTML.slice(0, 90),
      c,
    );
    w.check(top === `${x}_${y}`, `mur: the node ${x}_${y} is on top under the hand (${top})`);
    await page.mouse.click(...c);
    await page.waitForTimeout(120);
  };
  /** The pin planted on a node, then the grip turned (↺ positive) by the real mouse, 110 px from the pin. */
  const turnAbout = async (P, c, deg) => {
    await node(...c);
    await placeState((s, c) => s.pin && s.pin[0] === c[0] && s.pin[1] === c[1], c);
    const [x, y] = [P.x0 + K1 * c[0], P.y0 - K1 * c[1]];
    await arcDrag([x, y], 110, 0, deg);
    await placeState((s, d) => (((s.turn - d) % 360) + 360) % 360 === 0, deg, 15000);
  };
  const growAbout = async (P, c, k) => {
    await node(...c);
    await placeState((s, c) => s.pin && s.pin[0] === c[0] && s.pin[1] === c[1], c);
    const [x, y] = [P.x0 + K1 * c[0], P.y0 - K1 * c[1]];
    const at = (r) => pt(x + 60 * r * Math.SQRT1_2, y - 60 * r * Math.SQRT1_2);
    await mouseDrag(await at(1), await at(k));
    await placeState((s, k) => s.k === k, k, 15000);
  };
  const mode = (m) => btn(`mu-mode-${m}`);
  /** A name picked in the row: a wrong one first (told what IT does, the right one not marked), then the right. */
  const nameIt = async (id, wrong, right) => {
    await page.waitForSelector(`[data-tw-names="${id}"]`, { timeout: 90000 });
    if (wrong) {
      await btn(`${id}-${wrong}`);
      await page.waitForTimeout(300);
      const marked = await page.locator(`[data-tw-names="${id}"] .is-right`).count();
      w.check(marked === 0, `${id}: after a wrong name, the right one is not marked`);
      await w.shot(page, `r-${id}-wrong`);
    }
    await btn(`${id}-${right}`);
  };

  // ── « Le mur d’échantillons »: the tracing slid, flipped over a line of two nodes, turned about a pin, enlarged ──
  if (from('mur')) {
    await until(() => window.__k2.scene() === 'mur', null, 60000);
    await page.waitForSelector('[data-k2-btn="mu-lay"]', { timeout: 90000 });
    await w.shot(page, '11-mur');
    await noCover('mur');
    await dark('mur');
    await zeroSize('mur');
    // VIVRE 1: the frieze — the tracing laid where it is (told: not moved), then slid 20 cm
    const PF = panel(80, 20);
    await btn('mu-lay');
    await said(/./, 'mur: a tracing laid without moving is told');
    await slid(PF, [20, 0]);
    await w.shot(page, '12-mur-slid');
    await btn('mu-lay');
    // the floor's sample: right, then down
    await placeState((s) => s.phase === 'sol' && s.live, null, 60000);
    const PS = panel(60, 40);
    await page.waitForSelector('[data-k2-btn="mu-lay"]:not([disabled])', { timeout: 60000 });
    await slid(PS, [20, 0]);
    await btn('mu-lay');
    await page.waitForTimeout(300);
    await slid(PS, [0, -20]);
    await w.shot(page, '13-mur-sol');
    await btn('mu-lay');
    // VIVRE 2: the mirror — slid first (Enzo's way: told where HIS flag points), then flipped over the joint
    await placeState((s) => s.phase === 'sample-miroir' && s.live, null, 60000);
    const P2 = panel(40, 20);
    await slid(P2, [20, 0]);
    await btn('mu-lay');
    await said(/pointe|fanion/, 'mur: a slid tracing on a mirrored flag is told by HIS flag');
    await wrongNotFollowedByRight('mur, the mirror', 'symétrie');
    await w.shot(page, '14-mur-miroir-wrong');
    await btn('mu-back');
    await mode('flip');
    await node(20, 0);
    await node(20, 20);
    await w.shot(page, '15-mur-miroir-flipped');
    await btn('mu-lay');
    await nameIt('mu-name-miroir', 'translation', 'axiale');
    // the half-turn about the tiles' corner
    await placeState((s) => s.phase === 'sample-demi' && s.live, null, 60000);
    const P4 = panel(40, 40);
    await mode('turn');
    await turnAbout(P4, [20, 20], 180);
    await w.shot(page, '16-mur-demi');
    await btn('mu-lay');
    await nameIt('mu-name-demi', 'axiale', 'centrale');
    // the quarter turn ↺
    await placeState((s) => s.phase === 'sample-quart' && s.live, null, 60000);
    await mode('turn');
    await turnAbout(P4, [20, 20], 90);
    await btn('mu-lay');
    await nameIt('mu-name-quart', null, 'rotation');
    // the nested squares: × 2 from the tile's centre
    await placeState((s) => s.phase === 'sample-gigogne' && s.live, null, 60000);
    const P1 = panel(20, 20);
    await mode('grow');
    await growAbout(P1, [10, 10], 2);
    await w.shot(page, '17-mur-gigogne');
    await btn('mu-lay');
    await nameIt('mu-name-gigogne', null, 'homothetie');
    await reason('mu-dire1', true);
    // PRÉVOIR: a translation announced for a mirror (the tracing then shows it: a new sample), then a quarter turn ↻
    await est('mu-est-0-translation');
    await placeState((s) => s.phase === 'predict-p-miroir' && s.live, null, 30000);
    await mode('flip');
    await node(0, 20);
    await node(20, 20);
    await btn('mu-lay');
    await said(/./, 'mur: a prediction the tracing contradicts is told');
    await w.shot(page, '18-mur-predict-miss');
    await est('mu-est-1-rotation');
    await placeState((s) => s.phase === 'predict-p-quart' && s.live, null, 30000);
    await mode('turn');
    await turnAbout(P4, [20, 20], -90);
    await btn('mu-lay');
    await reason('mu-why', true);
    // VARIER: motif 2 under paper — turned the wrong way first (told), then ↻
    await placeState((s) => s.phase === 'reverse' && s.live, null, 60000);
    await page.waitForSelector('[data-k2-btn="mu-lay"]:not([disabled])', { timeout: 60000 });
    await turnAbout(P4, [20, 20], 90);
    await btn('mu-lay');
    await said(/ne couvre pas/, 'mur: a tracing laid beside the hidden motif is told');
    await w.shot(page, '19-mur-reverse-wrong');
    await btn('mu-back');
    await turnAbout(P4, [20, 20], -90);
    await btn('mu-lay');
    await reason('mu-trap', true);
    await w.shot(page, '20-mur-trap');
    await reason('mu-enzo', true);
    await copy('mur', '21-mur-copy');
    if (!NOVOICE) await noCut('mur');
  }

  // ── « La rosace de l’atelier »: the tracing turned freely by its grip, the rule folded, angles typed ──
  const ROS = [480, 384];
  const RG = 316;
  if (from('rosace')) {
    if (FROM !== 'rosace') await ride('rosace');
    await until(() => window.__k2.scene() === 'rosace', null, 60000);
    await placeState((s) => s.grip === 'turn', null, 90000);
    await w.shot(page, '30-rosace');
    await noCover('rosace');
    await dark('rosace');
    await zeroSize('rosace');
    // VIVRE 1: turned 20° (not on the petals: told), then 90° (on them, but two petals: told), then 45°
    await arcDrag(ROS, RG, 0, 20);
    await said(/./, 'rosace: a tracing let go between the petals is told');
    await w.shot(page, '31-rosace-between');
    await arcDrag(ROS, RG, 20, 90);
    await said(/./, 'rosace: a turn of two petals is told');
    await arcDrag(ROS, RG, 90, 45);
    await placeState((s) => s.grip === null && s.phase === 'turn', null, 15000).catch(() => {});
    await w.shot(page, '32-rosace-back');
    // VIVRE 2: the rule folded at 30° (told), then on three axes
    await placeState((s) => s.grip === 'fold', null, 60000);
    await btn('ro-fold');
    await said(/./, 'rosace: a fold off an axis is told');
    await w.shot(page, '33-rosace-fold-wrong');
    let f = 30;
    for (const a of [45, 90, 135]) {
      await arcDrag(ROS, RG, f, a);
      await placeState((s, a) => s.fold === a, a, 15000);
      f = a;
      await btn('ro-fold');
      await placeState((s, a) => s.axes.includes(a), a, 15000);
    }
    await w.shot(page, '34-rosace-axes');
    await wrongThenRight('ro-count', 4, 8, 'rosace, the axes', '8');
    // VIVRE 3: the angle typed — the number of petals first (told), then 60; then 72
    await wrongThenRight('ro-type-6', 6, 60, 'rosace, six petals', '60');
    await w.shot(page, '35-rosace-typed');
    await answer('ro-type-5', 72);
    await reason('ro-dire1', true);
    await reason('ro-dire2', true);
    // PRÉVOIR: 12 petals, the number typed (told: a new rosace), then 18 petals: 20°
    await answer('ro-pred-0', 12);
    await said(/./, 'rosace: a predicted angle that does not lay it back is told');
    await w.shot(page, '36-rosace-predict-miss');
    await answer('ro-pred-1', 20);
    await reason('ro-why', true);
    // VARIER: every 18° — the angle typed back (told), then 20 petals
    await wrongThenRight('ro-reverse', 18, 20, 'rosace, every 18°', '20');
    // the pinwheel: two folds, none works
    await placeState((s) => s.phase === 'trap' && s.grip === 'fold', null, 60000);
    await btn('ro-fold');
    await arcDrag(ROS, RG, 30, 0);
    await btn('ro-fold');
    await w.shot(page, '37-rosace-moulin');
    await reason('ro-trap', true);
    await copy('rosace', '38-rosace-copy');
    if (!NOVOICE) await noCut('rosace');
  }

  // ── « Le sol de l’entrée »: the pin carried, the angle typed, the stamps ──
  const CROSS = [480, 356];
  const stampWith = async (a, all = true) => {
    const f = page.locator('[data-k2-input="so-angle"]:not([disabled])').first();
    await f.waitFor({ timeout: 90000 });
    await f.fill(String(a));
    await btn(all ? 'so-all' : 'so-stamp');
  };
  const done = () => placeState((s) => s.over || s.closed > 0, null, 30000);
  if (from('sol')) {
    if (FROM !== 'sol') await ride('sol');
    await until(() => window.__k2.scene() === 'sol', null, 60000);
    await page.waitForSelector('[data-tw-handle="pin"].is-live', { timeout: 90000 });
    await w.shot(page, '40-sol');
    await noCover('sol');
    await dark('sol');
    await zeroSize('sol');
    // VIVRE 1: the pin carried onto the cross; 16° (overlaps: told), erased, 22,5°
    await mouseDrag(await pt(58, 150), await pt(...CROSS));
    await placeState((s) => s.atCross);
    await stampWith(16);
    await done();
    await said(/chevauche/, 'sol: a flower that overlaps is told by HIS petal');
    await wrongNotFollowedByRight('sol, sixteen petals', '22,5');
    await w.shot(page, '41-sol-overlap');
    await btn('so-again');
    await stampWith('22,5');
    await done();
    await w.shot(page, '42-sol-sixteen');
    // VIVRE 2: Enzo's 65° stamps by itself; the flower of 9: 9° first (40 petals: told), then 40°
    await placeState((s) => s.phase === 'nine', null, 90000);
    await stampWith(9);
    await done();
    await said(/./, 'sol: a flower of another number of petals is told');
    await btn('so-again');
    await stampWith(40);
    await done();
    // VIVRE 3: the pin a tile off the cross — carried one node off (told), then onto the cross
    await placeState((s) => s.phase === 'off' && s.stamps === 9, null, 90000);
    await page.waitForSelector('[data-tw-handle="pin"].is-live', { timeout: 60000 });
    await w.shot(page, '43-sol-off');
    await mouseDrag(await pt(570, 356), await pt(570, 266));
    await said(/punaise/, 'sol: a pin off the cross is told');
    await mouseDrag(await pt(570, 266), await pt(...CROSS));
    await placeState((s) => s.atCross && s.stamps === 9, null, 30000);
    await reason('so-dire1', true);
    // PRÉVOIR: 45° announced « it does not close » (the floor closes it: a new angle), then 70°: it does not close
    await est('so-est-0-no');
    await said(/./, 'sol: a prediction the stamps contradict is told');
    await w.shot(page, '44-sol-predict-miss');
    await est('so-est-1-no');
    await reason('so-why', true);
    // VARIER: 20 petals — 20° typed (told), then 18°; the chain; Enzo's 9°
    await placeState((s) => s.phase === 'reverse', null, 60000);
    await stampWith(20);
    await done();
    await said(/./, 'sol: a reverse angle that makes another flower is told');
    await btn('so-again');
    await stampWith(18);
    await done();
    await wrongThenRight('so-chain', 2, 3, 'sol, two stamps of 40°', '3');
    await w.shot(page, '45-sol-chain');
    await reason('so-enzo', true);
    await copy('sol', '46-sol-copy');
    if (!NOVOICE) await noCut('sol');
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
        /40/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (360° ÷ 9 = 40°)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'mur' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own objects — the strip of tiles, the rosace's tracing, the stamp — moved by hand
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
    const kase = (i) => async () => page.locator(`[data-kb-case="${i}"]`).click();
    const BENCHES = [
      [
        'calque',
        [
          ['the move pressed: demi-tour', press('op:half')],
          ['the strip pulled longer', () => pull('[data-kb-scene] [data-drag="n"]', 90, 0)],
          ['typing 5 motifs', type('data-tw-lab-n', '5')],
          ['the case of the frieze', kase(0)],
        ],
      ],
      [
        'rosace',
        [
          ['typing 9 petals', type('data-tw-lab-n', '9')],
          ['the tracing turned by its grip', () => pull('[data-kb-scene] [data-drag="t"]', -40, 30)],
          ['the pinwheel pressed', press('sym:off')],
        ],
      ],
      [
        'tampon',
        [
          ['typing 40°', type('data-tw-lab-alpha', '40')],
          ['the pin dragged off the cross', () => pull('[data-kb-scene] [data-drag="pin"]', 40, 0)],
          ['the trap of 65°', kase(2)],
          ['typing 9°', type('data-tw-lab-alpha', '9')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-tw-lab="${kind}"] [data-kb-scene] [data-drag], [data-tw-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-tw-lab] [data-kb-formula] .katex').count()) >= 1,
          `fiche bench ${kind}: ${what} changes what it says`,
        );
        was = now;
      }
      w.check(
        (await page.locator('.kb__quest.is-won').count()) >= 1,
        `fiche bench ${kind}: its challenge is won by his hand`,
      );
      await w.shot(page, `63-fiche-lab-${kind}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'mur') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__twLong && { seen: window.__twLong.seen, long: [...window.__twLong.long] },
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
    for (const id of ['mur', 'rosace', 'sol']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'mur') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-tw-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('mur');
    await tp.waitForTimeout(250);
    await stop('sol');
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
      heard.length > 0 && !heard.some((x) => /calque sur le mur|Romy|drapeau/i.test(x)),
      `a place left by the map says nothing more (${heard.length} sentences heard in the next one)`,
    );
  }
});
