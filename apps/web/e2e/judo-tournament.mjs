// THE WALK OF « Le tournoi de judo » (`judo-tournament`, lesson `difference-de-deux-carres`): played on a running vite
// of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no
// text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no
// control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop)
// and as a student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the
// ride (pure play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line, and no
// line said has timings of another wording. EVERY GESTURE IS WALKED WITH THE REAL MOUSE (`mouseDrag`, page.mouse): the
// strip carried under the tatami, the square that sticks out onto the trolley, the post's corner and the big square's
// corner dragged (a wrong size first), the strips and the corner laid from the rack (an unfinished square first), the
// two red films (GAME_WORLD.md §0bis).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/judo-tournament.mjs <outDir>   [JD_FROM=<place>] [JD_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'difference-de-deux-carres';
const CHAPTER = 'nombres_calculs';
const w = createWalk('judo-tournament');

// the places' geometry, in the scene's viewBox (gameworld/judoTournament/field.js): the tatami's corner T0, the
// length drawn for x (XU) and for 1 m (U)
const [X0, Y0, XU, U] = [170, 110, 288, 36];
const B = 3 * U; // a strip of 3 m
const STRIP = [X0 + XU - B / 2, Y0 + XU / 2]; // the strip of 3 on the right side
const STRIP_SLOT = [X0 + XU / 2, Y0 + XU + B / 2]; // … lying under the tatami
const OVER = [X0 + XU - B / 2, Y0 + XU + B / 2]; // the square that sticks out
const TROLLEY = [800, 450];
const POST = (c) => [X0 + XU - U * c, Y0 + XU - U * c]; // the post's corner for a side c
const BIG = (k) => [X0 + 110 * k, Y0 + 110 * k]; // the big square's corner for a side k·x
const RACK = { strip: [700, 250], corner: [840, 175] };
const GROW = {
  right: [X0 + XU + B / 2, Y0 + XU / 2],
  bottom: [X0 + XU / 2, Y0 + XU + B / 2],
  corner: [X0 + XU + B / 2, Y0 + XU + B / 2],
};
const CUT = { right: [X0 + XU - B / 2, Y0 + XU / 2], bottom: [X0 + XU / 2, Y0 + XU - B / 2] };

await w.run(async () => {
  const { page } = await w.student({ uid: 9620, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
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

  const FROM = process.env.JD_FROM ?? '';
  const NOVOICE = Boolean(process.env.JD_NOVOICE);
  const ORDER = ['', 'tatami', 'echauffement', 'finale', 'rush', 'teacher'];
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
        const s = document.querySelector('[data-k2-place]')?.jdState?.();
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
      return [...document.querySelectorAll('.k2-dock, .jd-q, .k2-q, .k2-copy, .jd-plate')]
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
      const z = document.querySelector('[data-k2-place] [data-jd-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-jd-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'tatami') {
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
      await page.locator('[data-k2-labhost] [data-wb-close]').click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-yes');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('tatami');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « Le tatami »: the strip changes side, the square that sticks out goes back, the mats counted ──
  if (from('tatami')) {
    await until(() => window.__k2.scene() === 'tatami', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-jd-piece="strip"]', { state: 'attached', timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '11-tatami');
    await noCover('tatami');
    await dark('tatami');
    await zeroSize('tatami');
    await drag(STRIP, STRIP_SLOT);
    await placeState((s) => s.moved);
    await page.waitForSelector('[data-k2-place] [data-jd-piece="over"]', { state: 'attached', timeout: 30000 });
    await w.shot(page, '12-tatami-over');
    await drag(OVER, TROLLEY);
    await placeState((s) => s.gone);
    await w.shot(page, '13-tatami-rectangle');
    await wrongThenRight('ta-count', 6, 9, 'tatami, the mats');
    await reason('ta-area', true);
    await reason('ta-dire', true);
    // PRÉVOIR: HIS number told, a new tatami; then the right number
    await answer('ta-pred-0', 10);
    await page.waitForTimeout(400);
    w.check(/10 tapis/.test(await sayText()), 'tatami: a prediction is told by HIS number (10 tapis)');
    await wrongNotFollowedByRight('tatami, a prediction', 'Bien vu');
    await page.waitForSelector('[data-k2-input="ta-pred-1"]', { timeout: 60000 });
    await w.shot(page, '14-tatami-predict');
    await answer('ta-pred-1', 16);
    await page.waitForSelector('[data-k2-input="ta-big"]', { timeout: 60000 });
    await page.waitForTimeout(300);
    await w.shot(page, '15-tatami-big');
    await wrongThenRight('ta-big', 2, 4, 'tatami, the squares of the side 2x');
    await reason('ta-hugo', true);
    await w.shot(page, '17-tatami-hugo');
    await copy('tatami', '18-tatami-copy');
  }

  // ── « L’échauffement »: the post's corner dragged to ITS area, the rectangle read, the big square ──
  if (from('echauffement')) {
    if (FROM !== 'echauffement') await ride('echauffement');
    await until(() => window.__k2.scene() === 'echauffement', null, 60000);
    await page.waitForSelector('[data-k2-btn="ec-post-set"]', { timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '21-echauffement');
    await noCover('echauffement');
    await dark('echauffement');
    await btn('ec-post-set'); // the post as it stands: 2 by 2
    await page.waitForTimeout(300);
    w.check(/occupe 4 m²/.test(await sayText()), 'echauffement: HIS post is told by its own area (2 sur 2, 4 m²)');
    await drag(POST(2), POST(5));
    await placeState((s) => s.c === 5);
    await btn('ec-post-set');
    await page.waitForTimeout(300);
    w.check(/occupe 25 m²/.test(await sayText()), 'echauffement: a post too big is told by its own area (25 m²)');
    await wrongNotFollowedByRight('echauffement, the post', '4 sur 4');
    await w.shot(page, '22-echauffement-post-wrong');
    await drag(POST(5), POST(4));
    await placeState((s) => s.c === 4);
    await btn('ec-post-set');
    await placeState((s) => s.rebuilt, null, 60000);
    await page.waitForTimeout(400);
    await w.shot(page, '23-echauffement-rectangle');
    await reason('ec-sides', true);
    await reason('ec-dire', true);
    await answer('ec-pred-0', 49);
    await page.waitForTimeout(400);
    w.check(/49 sur 49/.test(await sayText()), 'echauffement: a prediction is told by HIS number (49 sur 49)');
    await wrongNotFollowedByRight('echauffement, a prediction', 'Bien vu');
    await page.waitForSelector('[data-k2-input="ec-pred-1"]', { timeout: 60000 });
    await w.shot(page, '24-echauffement-predict');
    await answer('ec-pred-1', 5);
    // the big zone: the big square's corner on the lattice of x
    await page.waitForSelector('[data-k2-btn="ec-big-set"]', { timeout: 90000 });
    await page.waitForTimeout(400);
    await btn('ec-big-set'); // one square x² only
    await page.waitForTimeout(300);
    w.check(/contient 1 carré /.test(await sayText()), 'echauffement: HIS big square is told by its squares (1)');
    await drag(BIG(1), BIG(3));
    await placeState((s) => s.k === 3);
    await btn('ec-big-set');
    await page.waitForTimeout(300);
    w.check(/contient 9 carrés/.test(await sayText()), 'echauffement: a big square too big is told (9 carrés)');
    await w.shot(page, '25-echauffement-big-wrong');
    await drag(BIG(3), BIG(2));
    await placeState((s) => s.k === 2);
    await btn('ec-big-set');
    await wrongThenRight('ec-root', 24, 7, 'echauffement, the post of 49', '7 sur 7');
    await page.waitForSelector('[data-k2-reasons="ec-trap"]', { timeout: 90000 });
    await page.waitForTimeout(300);
    await w.shot(page, '26-echauffement-trap');
    await reason('ec-trap', true);
    await reason('ec-hugo', true);
    await w.shot(page, '27-echauffement-hugo');
    await copy('echauffement', '28-echauffement-copy');
  }

  // ── « La finale »: the square built from the rack (an unfinished one first), the films that overlap ──
  if (from('finale')) {
    if (FROM !== 'finale') await ride('finale');
    await until(() => window.__k2.scene() === 'finale', null, 60000);
    await page.waitForSelector('[data-k2-btn="fi-built"]', { timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '31-finale');
    await noCover('finale');
    await dark('finale');
    await btn('fi-built'); // nothing laid
    await page.waitForTimeout(300);
    w.check(/Rien n’est posé/.test(await sayText()), 'finale: nothing laid is told');
    await drag(RACK.strip, GROW.right);
    await placeState((s) => s.laid.right);
    await btn('fi-built');
    await page.waitForTimeout(300);
    w.check(/pas bordé/.test(await sayText()), 'finale: HIS square with one strip is told (a side not edged)');
    await drag(RACK.strip, GROW.bottom);
    await placeState((s) => s.laid.bottom);
    await btn('fi-built');
    await page.waitForTimeout(300);
    w.check(/trou dans le coin/.test(await sayText()), 'finale: HIS square without its corner is told (a hole)');
    await w.shot(page, '32-finale-no-corner');
    await drag(RACK.corner, GROW.corner);
    await placeState((s) => s.laid.corner);
    await w.shot(page, '33-finale-built');
    await btn('fi-built');
    await wrongThenRight('fi-a1', 3, 6, 'finale, the x');
    await wrongThenRight('fi-a0', 6, 9, 'finale, the corner');
    await reason('fi-dire', true);
    await reason('fi-hugo', true);
    await w.shot(page, '34-finale-hugo');
    // the children's tatami: two films
    await placeState((s) => s.mode === 'cut' && s.rack, null, 90000);
    await page.waitForTimeout(400);
    await drag(RACK.strip, CUT.right);
    await placeState((s) => s.laid.right);
    await drag(RACK.strip, CUT.bottom);
    await placeState((s) => s.laid.bottom);
    await page.waitForTimeout(400);
    await w.shot(page, '35-finale-films');
    await wrongThenRight('fi-cut-a1', 3, 6, 'finale, the films');
    await reason('fi-twice', true);
    await answer('fi-pred-0', 4);
    await page.waitForTimeout(400);
    w.check(/4x/.test(await sayText()), 'finale: a prediction is told by HIS number (4x)');
    await wrongNotFollowedByRight('finale, a prediction', 'Bien vu');
    await page.waitForSelector('[data-k2-input="fi-pred-1"]', { timeout: 60000 });
    await w.shot(page, '36-finale-predict');
    await answer('fi-pred-1', -10);
    await copy('finale', '38-finale-copy');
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
    const keys = !FROM || FROM === 'tatami' ? await page.locator('[data-k2-end-key]').count() : 0;
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-jd-lab-x]', { timeout: 15000 });
      const kind = await page.locator('[data-jd-lab]').getAttribute('data-jd-lab');
      await page.locator('[data-jd-lab-x]').fill(String({ 'somme-difference': 5, factoriser: 6, carres: 4 }[kind]));
      await page.locator('[data-jd-lab-x]').press('Enter'); // the bench judges a number when he stops
      await page.waitForTimeout(250);
      await w.shot(page, `63-fiche-lab-${k}`);
      // the bench moved by hand: the strip carried under the tatami, the band beside the zone, the square's corner
      const said = () => page.locator('[data-jd-lab-out]').innerText();
      // what the bench shows: its formula and its lines (a gesture may change only the formula)
      const shown = () => page.locator('[data-jd-lab]').innerText();
      const before = await shown();
      const id = { 'somme-difference': 'strip', factoriser: 'band', carres: 'n' }[kind];
      const piece = await page.locator(`[data-kb-scene] [data-drag="${id}"]`).first().boundingBox();
      const [gx, gy] = [piece.x + piece.width / 2, piece.y + piece.height / 2];
      const [dx, dy] = { 'somme-difference': [-40, 160], factoriser: [220, -60], carres: [-60, -60] }[kind];
      await page.mouse.move(gx, gy);
      await page.mouse.down();
      await page.mouse.move(gx + dx, gy + dy, { steps: 8 });
      await page.mouse.up();
      await page.waitForTimeout(200);
      w.check((await shown()) !== before, `the bench « ${kind} »: the scene answers his hand`);
      await w.shot(page, `64-fiche-lab-${k}-moved`);
      // the trap, shown: the scene says why it does not hold
      await page.locator('[data-kb-case]', { hasText: 'le piège' }).click();
      await page.waitForTimeout(200);
      w.check(
        /n’est pas le carré|rien à retirer|Il manque/.test(await said()),
        `the bench « ${kind} »: the trap is shown with its reason (${(await said()).split('\n')[0]})`,
      );
      await w.shot(page, `65-fiche-lab-${k}-trap`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'tatami') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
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
    const { page: tp } = await w.teacher({ uid: 9621, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['tatami', 'echauffement', 'finale']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'tatami') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-jd-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of a former world opens NO world — the lesson's home
  for (const word of ['reglable', 'dalles']) {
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
