// THE WALK OF « Le musée des automates » (`automata-museum`, lesson `multiples-et-diviseurs-communs`): played on a running
// vite of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no
// text under 12 px, no raw formula, no formula wider than Zéro's card). The rules of GAME_WORLD.md §0 every 2D lesson
// keeps: Zéro's card covers no control; no voice is cut; a wrong answer is never followed by the right one shown; the map
// as a teacher (every stop) and as a student (the stops reached); the lab opens and closes; the stage start, the
// check-up's parcel run and the ride (pure play) are kit2d's (Ligne Express's); the voice's words light up in the text
// shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: the punch slid along the tape (a notch that is no multiple first) and typed; the scissors
// slid and typed (a length where an automaton has not finished its step, a loop too long); prime cards carried onto the
// rail and clicked (a rail too short, then too long); the exponents of the drawers typed; the crank turned around the
// small wheel by the mouse, then by the held arrow; the turns of two wheels typed (an impossible pair, a late meeting);
// two notes carried onto their hooks (one on the wrong hook first) and hung by two clicks; the days of the calendar
// clicked (a rest day first), its pages turned.
// WHAT HE DID STAYS (owner, 2026-12-11): every failed try of a place is looked at again 2.5 s later, unchanged, and leaves
// by his next gesture (`stays`); a missed prediction waits for his button. An entry that is no answer (empty, 0, 7,5) is
// told in its field and costs nothing (`oddEntries`).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/automata-museum.mjs <outDir>   [AM_FROM=<place>] [AM_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'multiples-et-diviseurs-communs';
const CHAPTER = 'nombres_calculs';
const w = createWalk('automata-museum');

// the places' geometry, in the scene's viewBox (gameworld/automataMuseum/field.js)
const TAPE = { x0: 74, step: 8.6, drum: 392, bell: 446 };
const notchX = (n, from = 0) => TAPE.x0 + (n - from) * TAPE.step;
// the scissors snap to the notch under the pointer plus half a step (places/musique.js › setCut)
const cutX = (n) => notchX(n) - TAPE.step / 2;
const RAIL_C = [480, 360];
const HOOKS = { meet: [690, 250], share: [690, 470] };

await w.run(async () => {
  const { page } = await w.student({ uid: 9640, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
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
    // the brevet page and Zéro's verdict are read TOGETHER: neither lies on the other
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
  /** Every field and button of the console stands inside its card (a row of two fields was once wider than it). */
  const dockHolds = async (where) => {
    const out = await page.evaluate(() => {
      const d = document.querySelector('.k2-dock')?.getBoundingClientRect();
      return [...document.querySelectorAll('.k2-dock input, .k2-dock button, .k2-dock .katex')]
        .filter((n) => n.offsetParent)
        .filter((n) => n.getBoundingClientRect().right > d.right + 1 || n.getBoundingClientRect().left < d.left - 1)
        .map((n) => n.className || n.dataset.k2Input);
    });
    w.check(out.length === 0, `${where}: the console holds its fields${out.length ? ` (out: ${out.join(' ')})` : ''}`);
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
    w.check(
      !new RegExp(`(?<![0-9])${right}(?![0-9])`).test(text),
      `${where}: after a wrong answer, the right one (${right}) is not shown`,
    );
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

  const FROM = process.env.AM_FROM ?? '';
  const NOVOICE = Boolean(process.env.AM_NOVOICE);
  const ORDER = ['', 'musique', 'toile', 'roues', 'calendrier', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  /** A number typed in a field (the console's), nothing pressed. */
  const type = async (id, v) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 });
    await f.fill(String(v));
  };
  /** A number typed in a field, then its « Valider ✓ ». */
  const answer = async (id, v) => {
    await type(id, v);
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
          const s = document.querySelector('[data-k2-place]')?.amState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.amState?.() ?? null);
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
  /** The centre of a thing of the scene on the screen. */
  const centre = async (sel) => {
    const b = await page.locator(`[data-k2-place] ${sel}`).first().boundingBox();
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  const said = async (re, what) => {
    // a sentence may follow another one that is given the time to be read
    await page
      .waitForFunction(
        ([src, flags]) => new RegExp(src, flags).test(document.querySelector('[data-k2-say-text]')?.innerText ?? ''),
        [re.source, re.flags],
        { timeout: 5000 },
      )
      .catch(() => {});
    const text = await sayText();
    w.check(re.test(text), `${what} (« ${text.slice(0, 90)} »)`);
  };
  /** A sentence Zéro said since the last call, even if the next one has already replaced it (an animation's end). */
  const heard = async (re, what) => {
    const hit = await page
      .waitForFunction(
        ([src, flags]) => window.__amSaid.find((t) => new RegExp(src, flags).test(t)) ?? null,
        [re.source, re.flags],
        { timeout: 30000 },
      )
      .then((h) => h.jsonValue())
      .catch(() => null);
    w.check(Boolean(hit), `${what} (« ${(hit ?? (await sayText())).slice(0, 90)} »)`);
    await page.evaluate(() => {
      window.__amSaid = [];
    });
  };
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .am-q, .k2-q, .k2-copy, .am-plate')]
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
      const z = document.querySelector('[data-k2-place] [data-am-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-am-person]')?.getBoundingClientRect().height ?? 0;
      return [z, p];
    });
    w.check(
      r[0] > 0 && (r[1] === 0 || r[0] / r[1] > 0.7),
      `${where}: Zéro at his size (${Math.round(r[0])} px, a person ${Math.round(r[1])} px)`,
    );
  };
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'musique') {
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
      let p = 0;
      for (const r of right) {
        if (/^-?[\d,.]+$/.test(r)) {
          await inputs.nth(k).fill(wrong && k === 0 ? String(Number(r.replace(',', '.')) + 1) : r);
          k += 1;
        } else {
          await page
            .locator('[data-k2-copy] .k2-pick')
            .nth(p)
            .locator(`[data-k2-word="${r.replace(/"/g, '\\"')}"]`)
            .click();
          p += 1;
        }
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

  const stateNow = () => page.evaluate(() => document.querySelector('[data-k2-place]').amState());
  /** What he did is still on the scene 2.5 s later: nothing of the place's state has changed (no timer wipes it). */
  const stays = async (where) => {
    const before = JSON.stringify(await stateNow());
    await page.waitForTimeout(2500);
    const after = JSON.stringify(await stateNow());
    w.check(
      before === after,
      `${where}: what he did is still there 2.5 s later${before === after ? '' : ` (${before} → ${after})`}`,
    );
  };
  /** An entry that is no answer: told by its own sentence, kept in its field; the case, the scene and the button stay. */
  const oddEntries = async (
    id,
    go,
    where,
    list = [
      ['', /Tape un nombre/],
      ['0', /entier/],
      ['7,5', /entier/],
    ],
  ) => {
    for (const [v, re] of list) {
      await type(id, v);
      const before = JSON.stringify(await stateNow());
      await btn(go);
      await said(re, `${where}: « ${v || 'rien'} » is told for what it is`);
      const kept = await page.locator(`[data-k2-input="${id}"]`).inputValue();
      w.check(
        kept.replace('.', ',') === v &&
          before === JSON.stringify(await stateNow()) &&
          (await page.locator(`[data-k2-btn="${go}"]:not([disabled])`).count()) === 1,
        `${where}: « ${v || 'rien'} » stays in its field and spends nothing (« ${kept} »)`,
      );
    }
  };
  /** A missed prediction: it waits for HIS button, then the next case comes. */
  const nextCase = async (id, where) => {
    await page.waitForSelector(`[data-k2-btn="${id}-next"]`, { timeout: 30000 });
    await stays(where);
    await btn(`${id}-next`);
  };
  await until(() => window.__k2?.scene());
  // Zéro's card is four lines at most: every text it shows in the whole walk is measured
  await page.evaluate(() => {
    window.__amLong = new Map();
    window.__amSaid = [];
    const measure = () => {
      const p = document.querySelector('[data-k2-say-text]');
      if (!p?.offsetParent) return;
      const said = p.innerText.replace(/\s+/g, ' ').trim();
      if (said && window.__amSaid.at(-1) !== said) window.__amSaid.push(said);
      const lines = Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight));
      if (lines > 4) window.__amLong.set(p.innerText.replace(/\s+/g, ' ').slice(0, 90), lines);
    };
    new MutationObserver(() => requestAnimationFrame(measure)).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });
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
      /toutes les 24 min/.test(hookText) && /toutes les 32 min/.test(hookText) && /ensemble à 10 h/.test(hookText),
      'the opening question: the rooster and the drum are drawn with their rhythms and the clock at 10 h',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-h2248');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    w.check(
      (await page.locator('[data-k2-revise-name], [data-k2-revise]').count()) >= 1,
      'check-up: the topics to revise are listed',
    );
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('musique');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  /** The screen's matrix of the place's scene: a point of the viewBox → the screen, computed here. */
  const ctm = () =>
    page.evaluate(() => {
      const m = document.querySelector('[data-k2-place] [data-k2-svg]').getScreenCTM();
      return [m.a, m.b, m.c, m.d, m.e, m.f];
    });
  const onScreen = ([a, b, c, d, e, f], [x, y]) => [a * x + c * y + e, b * x + d * y + f];

  /** The punch over notch `n`: slid there by the real mouse from where it hangs, or typed; then « Percer ». */
  const punch = async (n, how = 'type') => {
    await placeState((s) => s.live && !s.busy && s.punch !== null, null, 30000);
    if (how === 'slide') {
      const s = await stateNow();
      const row = s.kind === 'a' ? TAPE.drum : TAPE.bell;
      await drag([notchX(s.punch), row], [notchX(n), row]);
      await placeState((s, n) => s.punch === n, n, 5000);
    } else await type('am-punch', n);
    await btn('am-punch-go');
  };
  /** The scissors at `L`: slid by the real mouse, or typed; then « Couper et jouer ». */
  const cut = async (L, how = 'type') => {
    await placeState((s) => s.live && !s.busy && s.L !== null, null, 30000);
    if (how === 'slide') {
      const s = await stateNow();
      await drag([cutX(s.L), TAPE.drum], [cutX(L), TAPE.drum]);
      await placeState((s, L) => s.L === L, L, 5000);
    } else await type('am-cut', L);
    await btn('am-cut-go');
    await placeState((s) => s.busy, null, 5000).catch(() => {});
    await placeState((s) => !s.busy, null, 30000);
  };

  // ── « La boîte à musique »: the punch, the tape played, the scissors ──
  if (from('musique')) {
    await until(() => window.__k2.scene() === 'musique', null, 60000);
    await placeState((s) => s.live && s.kind === 'a' && s.a === 12 && s.b === 16 && s.punch !== null, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-musique');
    await noCover('musique');
    await dark('musique');
    await zeroSize('musique');
    await oddEntries('am-punch', 'am-punch-go', 'musique, the notch punched', [
      ['', /Tape un nombre/],
      ['0', /entier de 1 à 99/],
      ['7,5', /entier de 1 à 99/],
    ]);
    // 13: no multiple of 12 — a red ring, told by HIS notch
    await punch(13);
    await said(/13 n’est pas un multiple de 12/, 'musique: a notch that is no multiple of 12 is told so');
    await w.shot(page, '12-musique-bad-hole');
    await stays('musique, the refused hole');
    await punch(12, 'slide');
    await said(/Un trou au cran 12/, 'musique: the punch slid to 12 makes a hole');
    await punch(24);
    await punch(36, 'slide');
    await said(/Trois trous justes/, 'musique: three right holes, the punch finishes the row');
    await placeState((s) => s.kind === 'b' && s.live && s.ha.length === 9, null, 30000);
    await punch(16);
    await punch(32, 'slide');
    await punch(40);
    await said(/40 n’est pas un multiple de 16/, 'musique: 40 is no multiple of 16');
    await punch(48);
    await placeState((s) => s.punch === null && !s.busy && s.lit.join() === '0,48,96', null, 60000);
    await heard(/Ensemble : au cran 0, au cran 48, au cran 96/, 'musique: the tape played rings double at 0, 48, 96');
    await w.shot(page, '13-musique-played');
    // the scissors: 40 (neither has finished its step), 32 slid (the drum), 96 (right, but longer), 48
    await placeState((s) => s.live && s.L === 30, null, 60000);
    await oddEntries('am-cut', 'am-cut-go', 'musique, the scissors', [
      ['', /Tape un nombre/],
      ['7,5', /entier de 1 à 99/],
    ]);
    await cut(40);
    await said(/ni le tambour ni la cloche n’a fini son pas/, 'musique: a loop of 40 is told by both automata');
    await w.shot(page, '14-musique-loop-bad');
    await stays('musique, the loop of 40');
    await cut(32, 'slide');
    await said(/À 32, le tambour n’a pas fini son pas/, 'musique: a loop of 32 is told by the drum');
    await cut(96);
    await said(/une bande plus courte marche aussi/, 'musique: a loop of 96 works, but a shorter one too');
    await wrongNotFollowedByRight('musique, the loop of 96', 48);
    await cut(48);
    await said(/48 crans recommence juste/, 'musique: 48 is the shortest loop');
    await w.shot(page, '15-musique-loop');
    await reason('mu-dire1', true);
    await reason('mu-dire2', true);
    // PRÉVOIR: 42 for 12 and 21 — the bell strikes there, the drum does not; another tape
    await oddEntries('mu-pred-0', 'mu-pred-0-ok', 'musique, a prediction', [
      ['', /Tape un nombre/],
      ['0', /un cran après le départ/],
      ['7,5', /entier/],
    ]);
    await answer('mu-pred-0', 42);
    await said(/Au cran 42, le tambour ne frappe pas/, 'musique: HIS notch is played and told');
    await wrongNotFollowedByRight('musique, a prediction', 84);
    await page.waitForSelector('[data-k2-btn="mu-pred-0-next"]', { timeout: 30000 });
    await w.shot(page, '16-musique-prediction');
    await nextCase('mu-pred-0', 'musique, the missed prediction');
    await answer('mu-pred-1', 63);
    await said(/bien vu/, 'musique: the second prediction is right');
    await wrongThenRight('mu-coprime', 18, 77, 'musique, 7 and 11');
    await reason('mu-nino', true);
    await w.shot(page, '17-musique-nino');
    // two common multiples beyond 100: 120 is no multiple of 16
    await page.waitForSelector('[data-k2-input="mu-beyond-0"]', { timeout: 60000 });
    await type('mu-beyond-0', 120);
    await type('mu-beyond-1', 144);
    await btn('mu-beyond-ok');
    await said(/120 n’est pas un multiple de 16/, 'musique: 120 is told as no multiple of 16');
    await dockHolds('musique, two numbers beyond 100');
    await type('mu-beyond-0', 144);
    await type('mu-beyond-1', 192);
    await btn('mu-beyond-ok');
    await said(/les multiples de 48/, 'musique: the common multiples are the multiples of 48');
    await w.shot(page, '18-musique-beyond');
    await copy('musique', '19-musique-copy');
    if (!NOVOICE) await noCut('musique');
  }

  /** A card carried by the real mouse from its shelf onto the rail (or back). */
  const carryCard = async (id) => {
    await mouseDrag(await centre(`[data-am-piece="${id}"]`), await pt(...RAIL_C));
    await page.waitForTimeout(250);
  };

  // ── « La toile »: prime cards on the rail, the canvas sewn; the drawers' exponents ──
  if (from('toile')) {
    if (FROM !== 'toile') await ride('toile');
    await until(() => window.__k2.scene() === 'toile', null, 60000);
    await placeState((s) => s.live && s.a === 30 && s.b === 50 && s.drawers === null, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '21-toile');
    await noCover('toile');
    await dark('toile');
    await zeroSize('toile');
    await btn('am-sew');
    await said(/Le rail est vide/, 'toile: an empty rail is told so');
    await carryCard('L-0');
    await placeState((s) => s.rail.join() === '2');
    await btn('am-sew');
    await said(/Avec 2 cm, les deux frises sont coupées/, 'toile: a canvas of 2 cm cuts both friezes');
    await w.shot(page, '22-toile-cut');
    await stays('toile, the canvas of 2 cm');
    // a click carries a card too (a mouse-only student)
    await page.mouse.click(...(await centre('[data-am-piece="L-1"]')));
    await placeState((s) => s.rail.join() === '2,3');
    await carryCard('L-2');
    await btn('am-sew');
    await said(/Il manque/, 'toile: 30 cm is told by what the rail lacks for 50');
    await carryCard('R-0');
    await carryCard('R-2');
    await placeState((s) => s.rail.length === 5);
    await btn('am-sew');
    await said(/trop longue/, 'toile: 300 cm is told as too long');
    await wrongNotFollowedByRight('toile, 300 cm', 150);
    await page.mouse.click(...(await centre('[data-am-piece="R-0"]')));
    await placeState((s) => s.rail.length === 4);
    await btn('am-sew');
    await said(/Une toile de 150 cm/, 'toile: 150 cm, 5 trees and 3 clouds');
    await w.shot(page, '23-toile-sewn');
    // the drawers: 36 and 120, the exponents of 2, 3 and 5
    await placeState((s) => s.live && s.drawers !== null && s.a === 36, null, 60000);
    const exps = async (es) => {
      for (const [i, e] of es.entries()) await type(`to-powers-${i}`, e);
      await btn('to-powers-ok');
    };
    await exps([2, 2, 1]);
    await said(/la frise de 120 cm est coupée/, 'toile: the smaller exponent of 2 cuts the frieze of 120');
    await wrongNotFollowedByRight('toile, the drawers', 360);
    await w.shot(page, '24-toile-drawers-low');
    await exps([3, 2, 2]);
    await said(/trop longue/, 'toile: an exponent too high is told as too long');
    await dockHolds('toile, the drawers');
    await exps([3, 2, 1]);
    await said(/Une toile de 360 cm/, 'toile: 360 cm');
    await w.shot(page, '25-toile-drawers');
    await reason('to-dire1', true);
    await reason('to-dire2', true);
    await oddEntries('to-pred-0', 'to-pred-0-ok', 'toile, a prediction', [
      ['', /Tape un nombre/],
      ['0', /plus grand que 0/],
      ['7,5', /entier/],
    ]);
    await answer('to-pred-0', 540);
    await said(/une plus courte aussi/, 'toile: 540 cm holds both motifs, a shorter one too');
    await wrongNotFollowedByRight('toile, a prediction', 270);
    await page.waitForSelector('[data-k2-btn="to-pred-0-next"]', { timeout: 30000 });
    await w.shot(page, '26-toile-prediction');
    await nextCase('to-pred-0', 'toile, the missed prediction');
    await answer('to-pred-1', 196);
    await said(/bien vu/, 'toile: the second prediction is right');
    await wrongThenRight('to-cards', 21, 315, 'toile, the cards alone');
    await reason('to-nino', true);
    await reason('to-inside', true);
    await w.shot(page, '27-toile-inside');
    await copy('toile', '28-toile-copy');
    if (!NOVOICE) await noCut('toile');
  }

  // ── « Les engrenages »: the crank, the turns typed, the turntables, the notes ──
  if (from('roues')) {
    if (FROM !== 'roues') await ride('roues');
    await until(() => window.__k2.scene() === 'roues', null, 60000);
    await placeState((s) => s.live && s.crank && s.na === 14 && s.nb === 35, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '31-roues');
    await noCover('roues');
    await dark('roues');
    await zeroSize('roues');
    // the crank: one turn and a half around the small wheel with the real mouse…
    {
      const s = await stateNow();
      const m = await ctm();
      const [cx, cy] = s.centres.A;
      const r = s.centres.ra * 0.7;
      const at = (deg) =>
        onScreen(m, [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)]);
      await page.mouse.move(...at(0));
      await page.mouse.down();
      for (let deg = 10; deg <= 540; deg += 10) await page.mouse.move(...at(deg));
      await page.mouse.up();
      const t = (await stateNow()).t;
      w.check(t >= 20 && t < 70, `roues: the crank turned by the mouse moves the wheels (${t} teeth)`);
      await w.shot(page, '32-roues-crank');
    }
    // … then the arrow held until the marks meet (70 teeth)
    for (let k = 0; k < 80 && !(await stateNow()).face; k += 1) await page.keyboard.press('ArrowRight');
    await placeState((s) => s.face && s.t === 70 && !s.live, null, 10000);
    await heard(/après 70 dents : 5 tours et 2 tours/, 'roues: the marks meet after 70 teeth');
    await w.shot(page, '33-roues-met');
    // the crank locked: the turns typed — an impossible pair, a late meeting, then 8 and 5
    const turns = async (x, y) => {
      await type('ro-set-0', x);
      await type('ro-set-1', y);
      await btn('ro-set-ok');
    };
    await placeState((s) => s.live && s.na === 20 && s.nb === 32 && !s.crank, null, 60000);
    await page.waitForSelector('[data-k2-input="ro-set-0"]', { timeout: 60000 });
    await turns(5, 8);
    await said(/c’est impossible/, 'roues: 5 and 8 turns pass different teeth: impossible');
    await stays('roues, the impossible turns');
    await turns(16, 10);
    await placeState((s) => !s.busy && s.t === 320, null, 30000);
    await said(/déjà retrouvés avant/, 'roues: 16 and 10 turns meet, but late');
    await wrongNotFollowedByRight('roues, 16 and 10 turns', 160);
    await w.shot(page, '34-roues-late');
    await dockHolds('roues, the turns');
    await turns(8, 5);
    await placeState((s) => !s.busy && s.t === 160, null, 30000);
    await said(/Huit tours et cinq tours/, 'roues: 8 and 5 turns, the first meeting');
    await reason('ro-dire1', true);
    await reason('ro-dire2', true);
    await oddEntries('ro-pred-0', 'ro-pred-0-ok', 'roues, a prediction', [
      ['', /Tape un nombre/],
      ['0', /plus grand que 0/],
      ['7,5', /entier/],
    ]);
    await answer('ro-pred-0', 3);
    await placeState((s) => !s.busy && s.t === 63, null, 30000);
    await said(/Après 3 tours, les repères ne sont pas face à face/, 'roues: HIS turns are played and told');
    await wrongNotFollowedByRight('roues, a prediction', 4);
    await w.shot(page, '35-roues-prediction');
    await nextCase('ro-pred-0', 'roues, the missed prediction');
    await answer('ro-pred-1', 4);
    await placeState((s) => !s.busy && s.t === 112, null, 30000);
    await said(/bien vu/, 'roues: the second prediction is right');
    // the turntables: 112 s (the sum), then 192 s; the clock: 72 s, 3 min 2 s, then 3 min 12 s
    await wrongThenRight('ro-duration', 112, 192, 'roues, the turntables');
    await heard(/192 s : 4 tours de la danseuse/, 'roues: 192 s, 4 turns and 3 turns');
    await w.shot(page, '36-roues-tables');
    const clock = async (m, s) => {
      await type('ro-clock-0', m);
      await type('ro-clock-1', s);
      await btn('ro-clock-ok');
    };
    await page.waitForSelector('[data-k2-input="ro-clock-0"]', { timeout: 60000 });
    await clock(2, 72);
    await said(/les secondes vont de 0 à 59/, 'roues: 72 seconds are told as more than a minute');
    await clock(3, 2);
    await said(/ne font pas 192 s/, 'roues: 3 min 2 s is told so');
    await clock(3, 12);
    await said(/15 h 03 min 12 s/, 'roues: 3 min 12 s after 15 h');
    await reason('ro-nino', true);
    // the notes: the sharing carried onto the meeting's hook (refused), then onto its own; the meeting by two clicks
    await placeState((s) => s.live && s.hung !== null, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '37-roues-notes');
    await mouseDrag(await centre('[data-am-piece="share"]'), await pt(...HOOKS.meet));
    await said(/ce n’est pas une rencontre/, 'roues: the sharing on the meeting hook is told so');
    await placeState((s) => s.hung.meet === null && s.hung.share === null);
    await mouseDrag(await centre('[data-am-piece="share"]'), await pt(...HOOKS.share));
    await placeState((s) => s.hung.share === 'share');
    await page.mouse.click(...(await centre('[data-am-piece="meet"]')));
    await page.mouse.click(...(await centre('[data-am-hook="meet"]')));
    await placeState((s) => s.hung.meet === 'meet', null, 5000);
    await said(/partager, c’est un diviseur commun/, 'roues: both notes hung');
    await w.shot(page, '38-roues-hung');
    await copy('roues', '39-roues-copy');
    if (!NOVOICE) await noCut('roues');
  }

  /** A day of the calendar clicked by the real mouse. */
  const day = async (d) => {
    await page.mouse.click(...(await centre(`[data-am-day="${d}"]`)));
    await page.waitForTimeout(200);
  };

  // ── « Le calendrier »: the pegs of the days played, the day they meet again ──
  if (from('calendrier')) {
    if (FROM !== 'calendrier') await ride('calendrier');
    await until(() => window.__k2.scene() === 'calendrier', null, 60000);
    await placeState((s) => s.live && s.autos.length === 1 && s.autos[0].rest === 3, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '41-calendrier');
    await noCover('calendrier');
    await dark('calendrier');
    await zeroSize('calendrier');
    // day 4: the magician still rests — told by HIS day
    await day(4);
    await said(/Le jour 4, le magicien se repose encore/, 'calendrier: a rest day is told so');
    await w.shot(page, '42-calendrier-rest');
    await stays('calendrier, the rest day');
    await day(5);
    await said(/Le jour 5, le magicien joue/, 'calendrier: day 5, the magician plays');
    await day(9);
    await day(13);
    await placeState((s) => s.formula !== '', null, 10000);
    await said(/un cycle de 4 jours/, 'calendrier: the magician’s cycle of 4 days');
    await placeState((s) => s.live && s.autos.length === 2, null, 30000);
    await day(10);
    await said(/Le jour 10, l’acrobate se repose encore/, 'calendrier: day 10, the acrobat rests');
    await day(11);
    await day(21);
    await placeState((s) => s.lit.join() === '21' && !s.busy, null, 30000);
    await said(/Le jour 21, ils jouent tous les deux/, 'calendrier: day 21 holds both pegs');
    await w.shot(page, '43-calendrier-21');
    // the dragon: the day of the three, typed — 60 (the multiple, not the day), then 61
    await page.waitForSelector('[data-k2-input="ca-three"]', { timeout: 60000 });
    await oddEntries('ca-three', 'ca-three-ok', 'calendrier, the day of the three', [
      ['', /Tape un nombre/],
      ['1', /un jour après lui/],
      ['7,5', /entier/],
    ]);
    await answer('ca-three', 60);
    await placeState((s) => !s.busy && s.mine === 60, null, 30000);
    await said(/Le jour 60, aucun ne joue/, 'calendrier: day 60 is told by who plays');
    await wrongNotFollowedByRight('calendrier, day 60', 61);
    await w.shot(page, '44-calendrier-60');
    await stays('calendrier, day 60');
    await answer('ca-three', 61);
    await placeState((s) => !s.busy && s.lit.join() === '61', null, 30000);
    await said(/Le jour 61, les trois jouent ensemble/, 'calendrier: day 61, the three together');
    await reason('ca-dire1', true);
    await reason('ca-dire2', true);
    await answer('ca-pred-0', 112);
    await placeState((s) => !s.busy && s.mine === 112, null, 30000);
    await said(/Le jour 112, aucun ne joue/, 'calendrier: HIS day is turned to and told');
    await wrongNotFollowedByRight('calendrier, a prediction', 113);
    await w.shot(page, '45-calendrier-prediction');
    await nextCase('ca-pred-0', 'calendrier, the missed prediction');
    await answer('ca-pred-1', 73);
    await said(/bien vu/, 'calendrier: the second prediction is right');
    await reason('ca-week', true);
    await reason('ca-nino', true);
    // the counts: the pages turned by hand, a wrong count first
    await page.waitForSelector('[data-k2-input="ca-counts-0"]', { timeout: 60000 });
    await page.mouse.click(...(await centre('[data-am-page="1"]')));
    await placeState((s) => s.page === 1, null, 5000);
    await w.shot(page, '46-calendrier-page2');
    const counts = async (vs) => {
      for (const [i, v] of vs.entries()) await type(`ca-counts-${i}`, v);
      await btn('ca-counts-ok');
    };
    await counts([15, 6, 6]);
    await said(/Le dragon n’a pas joué 6 fois/, 'calendrier: a wrong count is told by its automaton');
    await dockHolds('calendrier, the counts');
    await counts([15, 6, 5]);
    await said(/15 fois, 6 fois et 5 fois/, 'calendrier: the counts');
    await w.shot(page, '47-calendrier-counts');
    await copy('calendrier', '48-calendrier-copy');
    if (!NOVOICE) await noCut('calendrier');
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
    if (!FROM) {
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
      w.check(
        /11 h 36/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (96 min after 10 h: 11 h 36)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'musique' ? await page.locator('[data-k2-end-key]').count() : 0;
    const PAIRS = { tape: ['12', '16'], canvas: ['40', '48'], gears: ['20', '32'], calendar: ['3', '9'] };
    const seen = [];
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-am-lab]', { timeout: 15000 });
      const kind = await page.locator('[data-am-lab]').first().getAttribute('data-am-lab');
      seen.push(kind);
      const [a, b] = PAIRS[kind];
      await page.locator('[data-am-lab-a]').fill(a);
      await page.locator('[data-am-lab-b]').fill(b);
      await page.locator('[data-am-lab-b]').press('Enter');
      await page.waitForTimeout(400);
      await w.shot(page, `63-fiche-lab-${kind}`);
      const out = () => page.locator('[data-am-lab-out]').innerText();
      const before = await out();
      // moved by hand: the scissors, an exponent; the gears turned and a day touched by a press
      if (kind === 'gears') await page.locator('[data-kb-scene] [data-press="turn"]').first().click();
      else if (kind === 'calendar') await page.locator('[data-kb-scene] [data-press^="day:"]').nth(20).click();
      else {
        const grip = await page.locator('[data-kb-scene] [data-drag]').first().boundingBox();
        const [gx, gy] = [grip.x + grip.width / 2, grip.y + grip.height / 2];
        await page.mouse.move(gx, gy);
        await page.mouse.down();
        await page.mouse.move(kind === 'canvas' ? gx : gx + 90, kind === 'canvas' ? gy - 90 : gy, { steps: 8 });
        await page.mouse.up();
      }
      await page.waitForTimeout(300);
      w.check((await out()) !== before, `the bench « ${kind} »: the scene answers his hand`);
      await w.shot(page, `64-fiche-lab-${kind}-moved`);
      await page.locator('[data-am-lab-b]').fill('');
      await page.locator('[data-am-lab-b]').press('Enter');
      await page.waitForTimeout(300);
      w.check(
        /Il faut un nombre entier de/.test(await out()),
        `the bench « ${kind} »: an empty field says what it wants and never leaves the last pair's result`,
      );
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'musique')
      w.check(
        keys === 4 && seen.join() === 'tape,canvas,gears,calendar',
        `the end: the four windows open with their live lab (${seen.join(', ')})`,
      );
  }

  {
    // « Les colis roulent avec toi… » is the shared parcel run's own sentence (kit2d), not this lesson's
    const long = (await page.evaluate(() => [...window.__amLong])).filter(([t]) => !t.startsWith('Les colis roulent'));
    w.check(long.length === 0, `Zéro's card is four lines at most${long.map(([t, n]) => `\n    ${n}: ${t}`).join('')}`);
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

  // ── a TEACHER opens each stage straight from the map (lessonEntry.teacherInWorld), with the real button ──
  {
    const { page: tp } = await w.teacher({ uid: 9641, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['musique', 'toile', 'roues', 'calendrier']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'musique') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-am-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of a former world opens NO world — the lesson's home
  {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=iles`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, '?monde=iles opens no former world: the lesson’s home');
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world.png` });
  }
});
