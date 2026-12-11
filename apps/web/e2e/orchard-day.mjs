// THE WALK OF « La journée au verger » (`orchard-day`, lesson `etendue-d-une-serie`): played on a running vite of this
// tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under
// 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is
// cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a student (the
// stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are
// kit2d's (Ligne Express's); the voice's words light up in the text shown for each line, and no line said has timings
// of another wording. EVERY GESTURE IS WALKED WITH THE REAL MOUSE (`mouseDrag`, page.mouse; the taps with
// page.mouse.click): the clips of the ribbon, the crates carried, the pickers led to the bench, the stacks tapped, the
// trophy (GAME_WORLD.md §0bis).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/orchard-day.mjs <outDir>   [OV_FROM=<place>] [OV_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'etendue-d-une-serie';
const CHAPTER = 'organisation_gestion_donnees_fonctions';
const w = createWalk('orchard-day');

// the places' geometry (gameworld/orchardDay/field.js and places/*.js)
const yOf = (k) => 600 - k * 30;
const XA = (i) => 230 + i * 120; // « La cueillette »'s stacks
const XB = (i) => 220 + i * 120; // « Le partage »'s stacks
const SEAT = (s) => 210 + s * 120;
const WAIT = (p) => [180 + p * 130, 330];
const TEAM = (t, i) => (t === 'a' ? 190 : 550) + i * 60;
const TEAM_MID = { a: 310, b: 670 };
const CLIP = [
  [840, 250],
  [840, 320],
];
const CUP = [905, 400];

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
      const atNow = await page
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
      if (atNow === 'end') break;
      const r = await page.evaluate(() => window.__k2.right());
      if (n === 0) {
        const wrong = r === 0 ? 1 : 0;
        await page.locator(`[data-k2-parcel="${wrong}"]`).click({ force: true });
        await until((i) => document.querySelector(`[data-k2-parcel="${i}"]`)?.classList.contains('is-wrong'), wrong);
        w.check(
          !(await page.locator(`[data-k2-parcel="${r}"]`).getAttribute('class')).includes('is-right'),
          `${where}: after a wrong parcel, the right one is not marked`,
        );
        // the reason of HIS choice is SPOKEN, not only shown (founder, 2026-12-10; SOUND.md §7)
        const said = await page.evaluate(() => window.__k2.voice());
        w.check(
          said.seq.some((id) => /^why-\d+$/.test(id)),
          `${where}: the wrong answer's reason is spoken (${said.seq.join(' ') || 'nothing'})`,
        );
      }
      await page.locator(`[data-k2-parcel="${r}"]`).click({ force: true });
      if (n === 0) {
        // a quick second try: « Trouvé ! On repart. » is said (his gesture may cut the reason, never the lesson)
        const found = await page
          .waitForFunction(() => window.__k2.voice().seq.includes('kit-found'), null, { timeout: 15000 })
          .then(
            () => true,
            () => false,
          );
        w.check(found, `${where}: the right answer after a wrong one is spoken (« Trouvé ! On repart. »)`);
      }
      await until((i) => window.__k2.right() !== i, r, 20000);
      n += 1;
    }
    w.check(n >= 1, `${where}: ${n} questions caught on parcels`);
  };

  const FROM = process.env.OV_FROM ?? '';
  const NOVOICE = Boolean(process.env.OV_NOVOICE);
  const ORDER = ['', 'cueillette', 'partage', 'concours', 'rush', 'teacher'];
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
        const s = document.querySelector('[data-k2-place]')?.ovState?.();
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
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .ov-q, .k2-q, .k2-copy, .ov-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  /** Zéro stands at his size on the field: as tall as a friend, never tiny. */
  const zeroSize = async (where) => {
    const r = await page.evaluate(() => {
      const z = document.querySelector('[data-k2-place] [data-ov-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-ov-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'cueillette') {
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

  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.ovState?.());
  /** A REAL tap of the mouse on a point of the place's viewBox. */
  const tap = async (X, Y) => {
    const [x, y] = await pt(X, Y);
    await page.mouse.click(x, y);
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
      await page.locator('[data-k2-labhost] [data-wb-close]').click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-poires');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('cueillette');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « La cueillette »: the ribbon across the stacks, the table, the tarps ──
  if (from('cueillette')) {
    await until(() => window.__k2.scene() === 'cueillette', null, 60000);
    await page.waitForSelector('[data-k2-btn="cu-measure"]', { timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '11-cueillette');
    await noCover('cueillette');
    await dark('cueillette');
    await btn('cu-measure'); // no clip hooked
    await page.waitForTimeout(300);
    w.check(/deux pinces/.test(await sayText()), 'cueillette: a ribbon without its clips is told, nothing measured');
    // HIS ribbon, with the mouse: from Lina's 5 to Tom's 9 — two stacks stick out
    await drag(CLIP[0], [XA(0), yOf(5) + 8]);
    await placeState((s) => s.clips[0] === 0);
    await drag(CLIP[1], [XA(1), yOf(9) + 8]);
    await placeState((s) => s.clips[1] === 1);
    await btn('cu-measure');
    await placeState((s) => s.ribbon && s.ribbon.out === 2);
    w.check(/2 piles sortent/.test(await sayText()), 'cueillette: HIS ribbon is told by ITS stacks left outside');
    await wrongNotFollowedByRight('cueillette, the ribbon', '11 - 4');
    await w.shot(page, '12-cueillette-out');
    await drag([XA(0), yOf(5) + 8], [XA(2), yOf(4) + 8]);
    await placeState((s) => s.clips[0] === 2);
    await drag([XA(1), yOf(9) + 8], [XA(3), yOf(11) + 8]);
    await placeState((s) => s.clips[1] === 3);
    await btn('cu-measure');
    await placeState((s) => s.ribbon && s.ribbon.out === 0 && s.ribbon.hi - s.ribbon.lo === 7, null, 30000);
    await w.shot(page, '13-cueillette-ribbon');
    await reason('cu-dire', true);
    await page.waitForSelector('[data-k2-input="cu-table"]', { timeout: 90000 });
    // two cells marked with the mouse
    await tap(150 + 230 + 55, 250 + 32);
    await tap(150 + 230 + 3 * 110 + 55, 250 + 32);
    await placeState((s) => s.marks.length === 2);
    await answer('cu-table', 6); // the counts
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('cueillette, the table', '10 - 2');
    await w.shot(page, '14-cueillette-table');
    await answer('cu-table', 8);
    await answer('cu-pred-0', 10); // 3 + 8 = 11
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('cueillette, a tarp', '11 cagettes');
    w.check((await state()).pred.open === false, 'cueillette: after a miss, the tarp stays on');
    await w.shot(page, '15-cueillette-pred-wrong');
    await answer('cu-pred-1', 3); // 12 − 9
    await placeState((s) => s.pred?.open === true);
    await w.shot(page, '16-cueillette-pred-ok');
    await page.waitForSelector('[data-k2-reasons="cu-hugo"]', { timeout: 90000 });
    await zeroSize('cueillette');
    await reason('cu-hugo', true);
    await copy('cueillette', '17-cueillette-copy');
  }

  // ── « Le partage »: the crates levelled, the photo lined up, two predictions ──
  if (from('partage')) {
    if (FROM !== 'partage') await ride('partage');
    await page.waitForSelector('[data-k2-place] [data-ov-piece="t3"]', { state: 'attached', timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '21-partage');
    await noCover('partage');
    await dark('partage');
    // six crates carried with the mouse: 3→2 ×3, 3→0, 1→0, 1→4
    for (const [i, j] of [
      [3, 2],
      [3, 2],
      [3, 2],
      [3, 0],
      [1, 0],
      [1, 4],
    ]) {
      const s0 = await state();
      await drag([XB(i), yOf(s0.heights[i]) + 15], [XB(j), yOf(s0.heights[j]) - 15]);
      await placeState((s, m) => s.moves === m + 1, s0.moves);
    }
    w.check(
      (await state()).heights.every((h) => h === 7),
      'partage: six crates carried with the mouse level every stack at 7',
    );
    await w.shot(page, '22-partage-level');
    await answer('pa-sum', 30);
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('partage, the total', '35 cagettes partagées');
    await answer('pa-sum', 35);
    await w.shot(page, '23-partage-mean');
    await reason('pa-dire-mean', true);
    await page.waitForSelector('[data-k2-place] [data-ov-piece="p0"]', { state: 'attached', timeout: 90000 });
    await w.shot(page, '24-partage-photo');
    await btn('pa-photo'); // nobody seated
    await page.waitForTimeout(300);
    w.check(/cinq places/.test(await sayText()), 'partage: an empty bench is told');
    // first in the order of the list (5, 9, 4, 11, 6): not ranged
    for (let p = 0; p < 5; p += 1) {
      const [x, y] = WAIT(p);
      await drag([x, y - 50], [SEAT(p), 550]);
      await placeState((s, a) => s.seats[a] === a, p);
    }
    await btn('pa-photo');
    await page.waitForTimeout(400);
    w.check(/n’est pas rangée/.test(await sayText()), 'partage: HIS line is told by its first pair out of order');
    await wrongNotFollowedByRight('partage, the photo', 'Lou est au milieu');
    await w.shot(page, '25-partage-photo-wrong');
    const want = [2, 0, 4, 1, 3]; // 4, 5, 6, 9, 11
    for (let s = 0; s < 5; s += 1) {
      const seats = (await state()).seats;
      if (seats[s] === want[s]) continue;
      const at = seats.indexOf(want[s]);
      await drag([SEAT(at), 550], [SEAT(s), 550]);
      await placeState((st, a) => st.seats[a[0]] === a[1], [s, want[s]]);
    }
    await btn('pa-photo');
    await page.waitForSelector('[data-k2-reasons="pa-dire-median"]', { timeout: 60000 });
    await w.shot(page, '26-partage-photo-ok');
    await reason('pa-dire-median', true);
    await answer('pa-pred-mean-0', 24); // the sum
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('partage, a mean', 'toutes 6');
    await w.shot(page, '27-partage-mean-wrong');
    await answer('pa-pred-mean-1', 7);
    await answer('pa-pred-med-0', 6); // a middle value
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('partage, a median', '6,5');
    await w.shot(page, '28-partage-median-wrong');
    await answer('pa-pred-med-1', 7);
    await page.waitForSelector('[data-k2-reasons="pa-hugo"]', { timeout: 90000 });
    await zeroSize('partage');
    await reason('pa-hugo', true);
    await copy('partage', '29-partage-copy');
  }

  // ── « Le concours »: the two teams' ribbons, the trophy ──
  if (from('concours')) {
    if (FROM !== 'concours') await ride('concours');
    await page.waitForSelector('[data-k2-place] [data-ov-q]', { timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '31-concours');
    await noCover('concours');
    await dark('concours');
    const R = [6, 9, 8, 7, 10];
    const G = [12, 4, 8, 11, 5];
    const tapStack = (t, i) => tap(TEAM(t, i), yOf((t === 'a' ? R : G)[i] / 2));
    await tapStack('a', 1);
    await tapStack('a', 2); // 9 and 8: three stacks outside
    await placeState((s) => s.ribbons.a && s.ribbons.a.out === 3);
    w.check(/3 piles dehors/.test(await sayText()), 'concours: HIS ribbon is told by ITS stacks left outside');
    await w.shot(page, '32-concours-ribbon-wrong');
    await tapStack('a', 0);
    await tapStack('a', 4);
    await placeState((s) => s.ribbons.a && s.ribbons.a.out === 0);
    await tapStack('b', 1);
    await tapStack('b', 0);
    await page.waitForSelector('[data-k2-input="co-range-a"]', { timeout: 60000 });
    await answer('co-range-a', 10); // the greatest value
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('concours, a range', '10 - 6');
    await answer('co-range-a', 4);
    await answer('co-range-b', 8);
    await page.waitForSelector('[data-k2-place] [data-ov-piece="cup"]', { state: 'attached', timeout: 60000 });
    await w.shot(page, '33-concours-trophy');
    await drag(CUP, [TEAM_MID.b, 330]);
    await page.waitForTimeout(600);
    w.check((await state()).cup === null, 'concours: the cup given to the wrong team glides back');
    await wrongNotFollowedByRight('concours, the trophy', 'La coupe va');
    await drag(CUP, [TEAM_MID.a, 330]);
    await placeState((s) => s.cup === 'a');
    await w.shot(page, '34-concours-trophy-ok');
    await reason('co-dire', true);
    await page.waitForSelector('[data-k2-place] [data-ov-piece="cup"]', { state: 'attached', timeout: 60000 });
    await drag(CUP, [TEAM_MID.b, 330]); // pair 0: the regular one is « a »
    await placeState((s) => s.cup === 'b');
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('concours, a prediction', 'Bien vu');
    await w.shot(page, '35-concours-pred-wrong');
    await placeState((s) => s.cup === null && s.series.a[0] === 4, null, 30000);
    await page.waitForSelector('[data-k2-place] [data-ov-piece="cup"]', { state: 'attached', timeout: 60000 });
    await drag(CUP, [TEAM_MID.b, 330]); // pair 1: « b »
    await placeState((s) => s.cup === 'b');
    await reason('co-position', true);
    await w.shot(page, '36-concours-position');
    await reason('co-hugo', true);
    await copy('concours', '37-concours-copy');
  }

  if (from('rush')) {
    if (FROM !== 'rush') await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '60-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`);
    await copy('the last round', '61-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    if (!FROM)
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
    await w.shot(page, '62-end');
    // the three windows are open only when the run went through the three places
    const keys = !FROM || FROM === 'cueillette' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches (owner, 2026-12-11): each window's own crate stacks, moved by hand and typed
    const benchText = () =>
      page.evaluate(() =>
        ['[data-kb-formula]', '[data-kb-scene]', '[data-kb-say]']
          .map((q) => document.querySelector(q).textContent)
          .join(),
      );
    const pull = async (sel, dy) => {
      const b = await page.locator(sel).first().boundingBox();
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y + dy, { steps: 8 });
      await page.mouse.up();
    };
    const BENCHES = [
      [
        'range',
        [
          ['pulling the sixth stack', () => pull('[data-drag="n"]', -90)],
          [
            'typing a stack of 5',
            () => page.fill('[data-ov-lab-x]', '5').then(() => page.press('[data-ov-lab-x]', 'Enter')),
          ],
        ],
      ],
      [
        'centre',
        [
          ['ranging the stacks', () => page.locator('[data-kb-scene] [data-press="sort"]').click()],
          [
            'typing a stack of 7',
            () => page.fill('[data-ov-lab-x]', '7').then(() => page.press('[data-ov-lab-x]', 'Enter')),
          ],
        ],
      ],
      [
        'compare',
        [
          ['pulling the Reinettes’ last stack', () => pull('[data-drag="n"]', -40)],
          ['typing 14', () => page.fill('[data-ov-lab-x]', '14').then(() => page.press('[data-ov-lab-x]', 'Enter'))],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(`[data-ov-lab="${kind}"] [data-kb-scene] [data-drag]`, { timeout: 15000 });
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-ov-lab-out] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'cueillette')
      w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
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
    for (const id of ['cueillette', 'partage', 'concours']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'cueillette') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-ov-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of a former world opens NO world — the lesson's home
  for (const word of ['reglable']) {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=${word}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, `?monde=${word} opens no former world: the lesson’s home`);
    // the home is not a world: a plain picture, its own walk (`lesson-doors.mjs`) checks that screen
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world-${word}.png` });
  }
});
