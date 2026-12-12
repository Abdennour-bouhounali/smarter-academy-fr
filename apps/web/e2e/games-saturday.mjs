// THE WALK OF « Le samedi des jeux » (`games-saturday`, lesson `probabilite-une-epreuve`): played on a running vite of
// this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text
// under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no
// voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a
// student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure
// play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle).
// Here: a sticker carried from the sheet onto a face, others clicked, one taken off by a click; the die carried onto
// the mat and clicked; the block and the true die tipped by their grip (one let go too early); BALLON's tiles tapped;
// the bag carried onto the tray and clicked; a vowel carried onto the rack (refused), a consonant carried, the rest
// clicked; the pin slid along the rack; the d20 carried into the tower; the ring's faces tapped (one that crosses
// first); the grey arc carried out of the ring and clicked back; the dragon's arc end dragged round the ring; a gem
// tapped; the three benches moved by hand at the end.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/games-saturday.mjs <outDir>   [SJ_FROM=<place>] [SJ_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'probabilite-une-epreuve';
const CHAPTER = 'organisation_gestion_donnees_fonctions';
const w = createWalk('games-saturday');

// the places' geometry, in the scene's viewBox (gameworld/gamesSaturday/field.js and the places)
const DIE_AT = [745, 380]; // the mat
const RACK = { x: 50, y: 560, w: 860, h: 60 };
const slotAt = (k, n) => [RACK.x + (RACK.w / n) * (k + 0.5), RACK.y + RACK.h / 2];
const edgeX = (p) => RACK.x + RACK.w * p;
const PIN_Y = RACK.y + RACK.h + 30;
const TRAY_MID = [500, 270];
const RING = { cx: 380, cy: 370, r: 220 };
const polar = (a, r = RING.r) => [
  RING.cx + r * Math.sin((a * Math.PI) / 180),
  RING.cy - r * Math.cos((a * Math.PI) / 180),
];
const OUT = [-80, 70];
const MOUTH = [810, 124];
const CM = 30;
/** The grip of a block (w × h cm) tilted by `deg` about its pivot (px, py): where the hand holds it. */
const grip = (px, py, wcm, hcm, deg) => {
  const a = (deg * Math.PI) / 180;
  const [x, y] = [(-wcm * CM) / 2, -hcm * CM];
  return [px + x * Math.cos(a) - y * Math.sin(a), py + x * Math.sin(a) + y * Math.cos(a)];
};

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
    const gap = await page.evaluate(() => {
      const say = document.querySelector('[data-k2-say]');
      const sheet = document.querySelector('.k2-copy--scene');
      if (!say?.classList.contains('is-on') || !sheet?.offsetParent) return null;
      const s = say.getBoundingClientRect();
      const c = sheet.getBoundingClientRect();
      return Math.round(Math.max(c.left - s.right, s.left - c.right, c.top - s.bottom, s.top - c.bottom));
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
  /** A REAL drag: down on `from`, moved in steps, up on `to` (screen points). */
  const mouseDrag = async (from, to, steps = 14) => {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.mouse.move(to[0], to[1], { steps });
    await page.mouse.up();
  };
  const wrongNotFollowedByRight = async (where, right) => {
    const text = await sayText();
    w.check(!text.includes(String(right)), `${where}: after a wrong answer, the right one (${right}) is not shown`);
  };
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

  const FROM = process.env.SJ_FROM ?? '';
  const NOVOICE = Boolean(process.env.SJ_NOVOICE);
  const ORDER = ['', 'atelier', 'mots', 'aventure', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  const answer = async (id, v) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 });
    await f.fill(String(v));
    await btn(`${id}-ok`);
  };
  /** A fraction typed in its two stacked fields, then its « Valider ✓ ». */
  const fraction = async (id, a, b) => {
    const top = page.locator(`[data-k2-input="${id}-a"]:not([disabled])`).first();
    await top.waitFor({ timeout: 90000 });
    await top.fill(String(a));
    await page.locator(`[data-k2-input="${id}-b"]`).first().fill(String(b));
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
        const s = document.querySelector('[data-k2-place]')?.sjState?.();
        // eslint-disable-next-line no-new-func
        return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
      },
      [String(fn), arg],
      { timeout },
    );
  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.sjState?.());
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
  const drag = async (a, b, steps) => mouseDrag(await pt(...a), await pt(...b), steps);
  const clickAt = async (a) => page.mouse.click(...(await pt(...a)));
  /** The screen centre of a thing of the scene. */
  const centre = async (sel) => {
    // the scene is repainted often: a node read may be replaced before it is measured — read it again
    for (let k = 0; ; k += 1) {
      const l = page.locator(`[data-k2-place] ${sel}`).first();
      await l.waitFor({ state: 'attached', timeout: 30000 });
      const b = await l.boundingBox().catch(() => null);
      if (b) return [b.x + b.width / 2, b.y + b.height / 2];
      if (k > 40) throw new Error(`no box for ${sel}`);
      await page.waitForTimeout(100);
    }
  };
  const clickOn = async (sel) => page.mouse.click(...(await centre(sel)));
  /** Waits until Zéro's card says `re` (his verdict may come after a step of the world). */
  const sayUntil = async (re, what) => {
    const ok = await page
      .waitForFunction(
        (src) => new RegExp(src).test(document.querySelector('[data-k2-say-text]')?.innerText ?? ''),
        re.source,
        {
          timeout: 30000,
        },
      )
      .then(() => true)
      .catch(() => false);
    w.check(ok, `${what} (« ${(await sayText()).slice(0, 90)} »)`);
  };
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
      return [...document.querySelectorAll('.k2-dock, .sj-q, .k2-q, .k2-copy, .sj-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  /** Zéro stands at his size in the place, on foot: as tall as a friend, never tiny. */
  const zeroSize = async (where) => {
    const r = await page.evaluate(() => {
      const z = document.querySelector('[data-k2-place] [data-sj-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-sj-person]')?.getBoundingClientRect().height ?? 0;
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
    const gripL = page.locator('.k2-copy--scene [data-k2-grip]');
    const boxOf = () => page.evaluate(() => document.querySelector('.k2-copy--scene').getBoundingClientRect().toJSON());
    const b0 = await boxOf();
    const g = await gripL.boundingBox();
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
  const wrongThenRight = async (id, wrong, right, where, hide) => {
    await answer(id, wrong);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight(where, hide ?? right);
    await answer(id, right);
  };
  const fracWrongThenRight = async (id, wrong, right, where, re) => {
    await fraction(id, ...wrong);
    if (re) await said(re, `${where}: HIS fraction ${wrong.join('/')} is told`);
    await wrongNotFollowedByRight(where, `${right[0]} sur ${right[1]}`);
    w.check(
      (await page.locator(`[data-k2-input="${id}-a"]`).first().inputValue()) === String(wrong[0]),
      `${where}: HIS numerator stays in its field`,
    );
    await fraction(id, ...right);
  };

  await until(() => window.__k2?.scene());
  if (!FROM) {
    await w.shot(page, '01-intro');
    await noCover('intro');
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
    const hookText = await page.locator('[data-k2-card="hook"]').innerText();
    w.check(
      /32 tuiles/.test(hookText) &&
        /11 voyelles/.test(hookText) &&
        /12 faces/.test(hookText) &&
        /au moins 5/.test(hookText),
      'the opening question: Clara’s bag (32 tiles, 11 vowels) and Ewen’s die (12 faces, at least 5) are drawn',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-clara');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('atelier');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « L’atelier »: stickers on the net, the die folded and thrown, the columns; the block tipped; BALLON ──
  if (from('atelier')) {
    await until(() => window.__k2.scene() === 'atelier', null, 60000);
    const sticker = async (a) => {
      await clickOn(`[data-sj-piece="pile:${a}"]`);
      await page.waitForTimeout(120);
    };
    const faceCentre = (k) => centre(`[data-sj-face="${k}"]`);
    /** Fold (the button), then the die thrown: carried onto the mat (`carry`) or clicked. */
    const foldAndThrow = async (carryIt, shot) => {
      await btn('at-fold');
      await page.waitForSelector('[data-k2-place] [data-sj-piece="die"]', { state: 'attached', timeout: 30000 });
      await page.waitForTimeout(300);
      if (shot) await w.shot(page, shot);
      if (carryIt) await mouseDrag(await centre('[data-sj-piece="die"]'), await pt(...DIE_AT));
      else await clickOn('[data-sj-piece="die"]');
      await placeState((s) => Boolean(s.cols), null, 60000);
    };
    await page.waitForSelector('[data-k2-btn="at-fold"]', { timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '11-atelier');
    await noCover('atelier');
    await dark('atelier');
    await zeroSize('atelier');
    // a sticker CARRIED from the sheet onto the first face, two more clicked
    await mouseDrag(await centre('[data-sj-piece="pile:lapin"]'), await faceCentre(0));
    await placeState((s) => s.faces[0] === 'lapin');
    await sticker('lapin');
    await sticker('lapin');
    await sticker('tortue');
    await sticker('tortue');
    // fold with a face left empty: told, nothing folds
    await btn('at-fold');
    await said(/n’a pas d’animal/, 'atelier: a face left empty is told');
    await w.shot(page, '12-atelier-empty-face');
    await sticker('renard');
    await placeState((s) => s.faces.every(Boolean));
    await foldAndThrow(true, '13-atelier-folded');
    await placeState((s) => s.cols?.join() === '3,2,1');
    await sayUntil(/Le lapin est sur 3 faces, le renard sur une seule/, 'atelier: 3 + 2 + 1 is told by HIS columns');
    await w.shot(page, '14-atelier-columns-321');
    await wrongNotFollowedByRight('atelier, his die', '2 faces des 6');
    // again, HIS stickers kept: one lapin taken off by a click, a renard clicked in
    await page.waitForSelector('[data-k2-btn="at-fold"]:not([disabled])', { timeout: 60000 });
    w.check(
      (await state()).faces.filter((f) => f === 'lapin').length === 3,
      'atelier: after a die judged, HIS stickers stay on the net',
    );
    await clickOn('[data-sj-piece="face:0"]');
    await placeState((s) => s.faces[0] === null);
    await sticker('renard');
    await placeState((s) => s.faces[0] === 'renard');
    await foldAndThrow(false);
    await said(/2 faces des 6/, 'atelier: 2 + 2 + 2 makes a fair die');
    // four animals on six faces: twice uneven, then the octahedron
    await page.waitForSelector('[data-k2-btn="at-fold"]:not([disabled])', { timeout: 90000 });
    for (const a of ['lapin', 'lapin', 'tortue', 'tortue', 'renard', 'herisson']) await sticker(a);
    await foldAndThrow(false);
    await page.waitForSelector('[data-k2-btn="at-fold"]:not([disabled])', { timeout: 90000 });
    await foldAndThrow(false);
    await said(/quatre animaux ne peuvent pas|Le lapin est sur 2/, 'atelier: four animals cannot share six faces');
    await placeState((s) => s.n === 8 && !s.cols, null, 90000);
    await page.waitForSelector('[data-k2-btn="at-fold"]:not([disabled])', { timeout: 60000 });
    await page.waitForTimeout(300);
    await w.shot(page, '15-atelier-octahedron');
    for (const a of ['lapin', 'lapin', 'tortue', 'tortue', 'renard', 'renard', 'herisson', 'herisson'])
      await sticker(a);
    await foldAndThrow(false);
    await said(/2 faces des 8/, 'atelier: two faces each of eight');
    await reason('at-dire1', true);
    await reason('at-dire2', true);
    // PRÉVOIR: the faces of eight counted as outcomes — another die; a yes for a fair die — another; then right
    await btn('at-eye-0-diff');
    await answer('at-count-0', 8);
    await said(/Tu as compté les faces/, 'atelier: the faces counted for the drawings is told');
    await wrongNotFollowedByRight('atelier, a prediction', 'bien vu');
    await w.shot(page, '16-atelier-prediction-run');
    await btn('at-eye-1-same');
    await answer('at-count-1', 5);
    await btn('at-equi-1-non');
    await said(/le même nombre de faces/, 'atelier: « non » for a fair die is told');
    await btn('at-eye-2-same');
    await answer('at-count-2', 3);
    await btn('at-equi-2-oui');
    await said(/bien vu/, 'atelier: a prediction run');
    await reason('at-why', true);
    await wrongThenRight('at-reverse', 4, 3, 'atelier, the twelve faces');
    // the block: let go before its edge (it falls back), then tipped; the true die tipped
    await placeState((s) => Boolean(s.block), null, 60000);
    await page.waitForSelector('[data-k2-btn="at-turn"]', { timeout: 60000 });
    await page.waitForTimeout(300);
    await w.shot(page, '17-atelier-block');
    let b = (await state()).block;
    await drag(grip(b.px, 470, b.w, b.h, 0), grip(b.px, 470, b.w, b.h, 12));
    await said(/retombe/, 'atelier: the block let go before its edge falls back');
    b = (await state()).block;
    await drag(grip(b.px, 470, b.w, b.h, 0), grip(b.px, 470, b.w, b.h, 80), 20);
    await placeState((s) => s.block.tipped);
    await said(/bascule/, 'atelier: the block tipped is told its angle');
    await btn('at-turn');
    const c = (await state()).cube;
    await drag(grip(c.px, 588, 3, 3, 0), grip(c.px, 588, 3, 3, 80), 20);
    await placeState((s) => s.cube.tipped);
    await w.shot(page, '18-atelier-tipped');
    await reason('at-trap', true);
    // Noam's BALLON: the B tapped (alone), then an L — its two tiles light up
    await page.waitForSelector('[data-k2-place] [data-sj-tile="0"]', { state: 'attached', timeout: 60000 });
    await page.waitForTimeout(400);
    await clickOn('[data-sj-tile="0"]');
    await clickOn('[data-sj-tile="2"]');
    await placeState((s) => s.tiles?.includes(2) && s.tiles?.includes(3));
    await w.shot(page, '19-atelier-ballon');
    await reason('at-noam', true);
    await copy('atelier', '20-atelier-copy');
    if (!NOVOICE) await noCut('atelier');
  }

  // ── « Les mots »: the bag poured, the tiles that make him play again on the rack, the share typed ──
  if (from('mots')) {
    if (FROM !== 'mots') await ride('mots');
    await until(() => window.__k2.scene() === 'mots', null, 60000);
    const trayTiles = async (ok) => {
      const s = await state();
      return s.tray.map((c, k) => [c, k]).filter(([c]) => c && ok(c));
    };
    await page.waitForSelector('[data-k2-place] [data-sj-piece="bag"]', { state: 'attached', timeout: 120000 });
    await page.waitForTimeout(400);
    await w.shot(page, '21-mots');
    await noCover('mots');
    await dark('mots');
    await zeroSize('mots');
    // the bag CARRIED onto the tray
    await mouseDrag(await centre('[data-sj-piece="bag"]'), await pt(...TRAY_MID));
    await placeState((s) => s.open && s.tray.filter(Boolean).length === 11 && s.event === 'consonne', null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '22-mots-poured');
    // a vowel CARRIED onto the rack: refused, back on the tray
    const [[v, vk]] = await trayTiles((c) => 'AEIOUY'.includes(c));
    await mouseDrag(await centre(`[data-sj-piece="tray:${vk}"]`), await pt(...slotAt(0, 11)));
    await said(new RegExp(`${v} n’est pas une consonne`), 'mots: a vowel on the rack is told');
    await placeState((s) => s.laid.length === 0);
    // a consonant carried, the others clicked
    const cons = await trayTiles((c) => !'AEIOUY'.includes(c));
    await mouseDrag(await centre(`[data-sj-piece="tray:${cons[0][1]}"]`), await pt(...slotAt(0, 11)));
    await placeState((s) => s.laid.length === 1);
    for (const [, k] of cons.slice(1)) await clickOn(`[data-sj-piece="tray:${k}"]`);
    await placeState((s) => s.laid.length === 5);
    await w.shot(page, '23-mots-rack');
    await fracWrongThenRight('mo-frac', [5, 6], [5, 11], 'mots, the share', /Ton 6 compte les voyelles/);
    await w.shot(page, '24-mots-share');
    // JEUX DE SOCIETE: the bag clicked; the E, then E or S
    await clickOn('[data-sj-piece="bag"]');
    await placeState((s) => s.open && s.event === 'E', null, 60000);
    const [[o, ok]] = await trayTiles((c) => c === 'O');
    await clickOn(`[data-sj-piece="tray:${ok}"]`);
    await said(new RegExp(`${o} ne fait pas rejouer`), 'mots: a tile that is not an E is told');
    for (const [, k] of await trayTiles((c) => c === 'E')) await clickOn(`[data-sj-piece="tray:${k}"]`);
    await fraction('mo-e', 4, 13);
    await placeState((s) => s.event === 'E|S', null, 60000);
    for (const [, k] of await trayTiles((c) => c === 'S')) await clickOn(`[data-sj-piece="tray:${k}"]`);
    await placeState((s) => s.laid.length === 5);
    await w.shot(page, '25-mots-e-or-s');
    await fraction('mo-es', 5, 13);
    await reason('mo-dire1', true);
    await reason('mo-dire2', true);
    // PRÉVOIR: the pin SLID along the rack, then a fraction off: the tiles fly, another bag
    await page.waitForSelector('[data-k2-btn="mo-pin-0"]', { timeout: 90000 });
    await page.waitForTimeout(300);
    await drag([edgeX(0.5), PIN_Y], [edgeX(0.29), PIN_Y]);
    await placeState((s) => s.pin !== null && Math.abs(s.pin - 0.29) < 0.02);
    await w.shot(page, '26-mots-pin');
    await btn('mo-pin-0');
    await fraction('mo-pred-0', 2, 5);
    await said(/dénominateur n’est pas le nombre de tuiles/, 'mots: a prediction is told by HIS denominator');
    await wrongNotFollowedByRight('mots, a prediction', '2 sur 7');
    await placeState((s) => s.laid.length === 2, null, 30000);
    await w.shot(page, '27-mots-prediction-run');
    await btn('mo-pin-1');
    await fraction('mo-pred-1', 3, 11);
    await said(/bien vu/i, 'mots: a prediction run');
    await reason('mo-why', true);
    await wrongThenRight('mo-reverse', 7, 9, 'mots, the bag of 21');
    await w.shot(page, '28-mots-reverse');
    await answer('mo-trap', 11);
    await said(/déjà une voyelle/, 'mots: an E counted twice is told');
    await w.shot(page, '29-mots-trap');
    await answer('mo-trap', 7);
    await reason('mo-noam', true);
    await fracWrongThenRight('mo-fix', [9, 14], [9, 23], 'mots, Noam', /ne compte pas toutes les tuiles/);
    await w.shot(page, '30-mots-noam');
    await copy('mots', '31-mots-copy');
    if (!NOVOICE) await noCut('mots');
  }

  // ── « L’aventure »: the d20 in the tower, the ring flipped, the two arcs; the dragon; cards; the ford; gems ──
  if (from('aventure')) {
    if (FROM !== 'aventure') await ride('aventure');
    await until(() => window.__k2.scene() === 'aventure', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-sj-piece="d20"]', { state: 'attached', timeout: 120000 });
    await page.waitForTimeout(400);
    await w.shot(page, '41-aventure');
    await noCover('aventure');
    await dark('aventure');
    await zeroSize('aventure');
    await mouseDrag(await centre('[data-sj-piece="d20"]'), await pt(...MOUTH));
    await placeState((s) => s.n === 20, null, 60000);
    await page.waitForTimeout(400);
    await w.shot(page, '42-aventure-ring');
    // a face that crosses tapped first: it flips back with its reason
    await clickOn('[data-sj-token="15"]');
    await said(/Avec 15, on franchit/, 'aventure: a face that crosses flips back, told by ITS number');
    for (let f = 1; f <= 6; f += 1) await clickOn(`[data-sj-token="${f}"]`);
    await placeState((s) => s.grey.length === 6);
    await w.shot(page, '43-aventure-grey');
    await fracWrongThenRight('av-fall', [14, 20], [6, 20], 'aventure, falling', /faces bleues/);
    await fracWrongThenRight('av-cross', [13, 20], [14, 20], 'aventure, crossing', /la face 7/);
    // the grey arc CARRIED out of the ring, then clicked back
    await placeState((s) => s.arcs.length === 2, null, 30000);
    const mid = polar(180 * (6 / 20));
    await drag(mid, [mid[0] + OUT[0], mid[1] + OUT[1]]);
    await placeState((s) => s.arcs[0].out);
    await page.waitForTimeout(300);
    await w.shot(page, '44-aventure-arc-out');
    await clickAt([mid[0] + OUT[0], mid[1] + OUT[1]]);
    await placeState((s) => !s.arcs[0].out);
    await said(/L’anneau se referme/, 'aventure: the two arcs close the ring');
    // the dragon: the arc's end DRAGGED round the ring to 0,3 writes its field
    await page.waitForSelector('[data-k2-input="av-drag"]', { timeout: 90000 });
    await page.waitForTimeout(300);
    await drag(polar(180), polar(108), 20);
    await placeState((s) => s.end !== null && Math.abs(s.end - 0.3) < 0.011);
    w.check(
      (await page.locator('[data-k2-input="av-drag"]').inputValue()) === '0,3',
      'aventure: the arc’s end dragged writes its share in the field',
    );
    await w.shot(page, '45-aventure-dragon');
    await btn('av-drag-ok');
    await answer('av-awake', '0,3');
    await said(/la part du dragon qui dort/, 'aventure: the same share typed again is told');
    await wrongNotFollowedByRight('aventure, the dragon', '0,7');
    await answer('av-awake', '0,7');
    await reason('av-dire1', true);
    await reason('av-dire2', true);
    // PRÉVOIR: a card, the contrary on another denominator: the arcs run, another card; then right
    await btn('av-eye-0-more');
    await fraction('av-pred-0', 19, 19);
    await sayUntil(/dénominateur a changé/, 'aventure: a contrary on another denominator is told');
    await wrongNotFollowedByRight('aventure, a prediction', '19 sur 20');
    await w.shot(page, '46-aventure-prediction-run');
    await btn('av-eye-1-more');
    await fraction('av-pred-1', 11, 17);
    await sayUntil(/bien vu/i, 'aventure: a prediction run');
    await reason('av-why', true);
    await wrongThenRight('av-reverse', 18, 2, 'aventure, the ford', 'au moins 3');
    await reason('av-trap', true);
    await placeState((s) => s.grey.length > 0);
    await w.shot(page, '47-aventure-trap-his-contrary');
    // Noam's gems: a gem tapped shows its colour (the ring of 29 gems, not the trap's 20 faces still on screen)
    await placeState((s) => s.n === 29, null, 90000);
    await page.waitForSelector('[data-k2-place] [data-sj-token="4"]', { state: 'attached', timeout: 90000 });
    await page.waitForTimeout(400);
    await clickOn('[data-sj-token="4"]');
    await placeState((s) => s.gems >= 1);
    await reason('av-noam', true);
    await fracWrongThenRight('av-fix', [10, 19], [19, 29], 'aventure, Noam', /restent les 29 gemmes/);
    await w.shot(page, '48-aventure-noam');
    await copy('aventure', '49-aventure-copy');
    if (!NOVOICE) await noCut('aventure');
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
    if (!FROM)
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'atelier' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own board, moved by hand and typed
    const benchText = () =>
      page.evaluate(() =>
        ['[data-kb-formula]', '[data-kb-scene]', '[data-kb-say]']
          .map((q) => document.querySelector(q).textContent)
          .join(),
      );
    const press = (id) => page.locator(`[data-kb-scene] [data-press="${id}"]`).first().click();
    const typeX = (v) => page.fill('[data-sj-lab-x]', String(v)).then(() => page.press('[data-sj-lab-x]', 'Enter'));
    const pullRound = async (sel) => {
      const b = await page.locator(sel).first().boundingBox();
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 60, y + 90, { steps: 10 });
      await page.mouse.up();
    };
    const BENCHES = [
      [
        'etabli',
        [
          ['pressing twelve faces', () => press('n:12')],
          [
            'sticking three of each of four animals',
            async () => {
              for (const [a, k] of [
                ['b', 1],
                ['c', 2],
                ['d', 3],
              ])
                for (let i = 0; i < k; i += 1) await press(`add:${a}`);
            },
          ],
        ],
      ],
      [
        'chevalet',
        [
          ['typing a bag of 14 tiles', () => typeX(14)],
          ['laying the seventh tile', () => press('slot:6')],
        ],
      ],
      [
        'anneau',
        [
          ['pulling the end of A round the ring', () => pullRound('[data-drag="end"]')],
          ['tapping the face 6', () => press('tok:6')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-sj-lab="${kind}"] [data-kb-scene] [data-drag], [data-sj-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-sj-lab-out] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'atelier') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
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

  // ── a TEACHER opens each stage straight from the map, with the real button ──
  {
    const { page: tp } = await w.teacher({ uid: 9611, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['atelier', 'mots', 'aventure']) {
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
      await tp.waitForSelector('[data-k2-place] [data-sj-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of the former road opens NO world — the lesson's home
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
